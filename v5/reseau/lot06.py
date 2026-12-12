"""Build the local review archive and the proposed static release scope."""
from hashlib import sha256
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT=Path(__file__).resolve().parents[2]
WORK=ROOT/'artifacts/v5-lot06-20261212'
ALLOW=ROOT/'v5/reseau/public-lot06.txt'
NOTICE="© 2026 Benjamin Aganze M. — Le Village des Lumières. Voir v2-integrated/credits.html et les notices de polices et du fournisseur.\n"
CSP="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'"
HEADERS=f"""/*
  Content-Security-Policy: {CSP}
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Cache-Control: no-cache
"""

def file_map():
    public={}
    for entry in ALLOW.read_text('utf8').splitlines():
        if not entry or entry.startswith('#'):
            continue
        path=PurePosixPath(entry)
        assert not path.is_absolute() and '..' not in path.parts
        relative=path.relative_to('site') if path.parts[0]=='site' else path
        assert str(relative) not in public
        public[str(relative)]=(ROOT/path).read_bytes()
    html=public['index.html'].decode('utf8')
    html,n=re.subn(r'\s*<script defer src="v2-integrated/publication\.js" data-channel="embedded"></script>', '', html)
    assert n==1
    html=html.replace('</head>', '  <link rel="stylesheet" href="/v5/reseau/edition-finale.css">\n  <link rel="stylesheet" href="/v5/reseau/finition.css">\n</head>')
    html=html.replace('</body>', '  <script type="module" src="/v5/reseau/village-final.mjs"></script>\n</body>')
    public['index.html']=html.encode()
    public['_headers']=HEADERS.encode()
    public['DROITS.txt']=NOTICE.encode()
    assert len(public)<=20000 and all(len(data)<=25*2**20 for data in public.values())
    for name in public:
        assert not any(segment in {'tests','docs','artifacts','workers','references','functions','fixtures'} for segment in name.split('/')),name
        assert not any(term in name for term in ('visites','provenance','_worker','publication-catalogue'))
    return public

def write_zip(archive, files):
    manifest=''.join(f'{sha256(data).hexdigest()}  {name}\n' for name,data in sorted(files.items())).encode()
    with ZipFile(archive,'w') as zip_file:
        for name,data in sorted({**files,'SHA256SUMS.txt':manifest}.items()):
            item=ZipInfo(name,(2026,12,12,0,0,0))
            item.compress_type=ZIP_DEFLATED
            item.external_attr=0o100644<<16
            zip_file.writestr(item,data)
    with ZipFile(archive) as zip_file:
        assert zip_file.testzip() is None
        assert zip_file.read('SHA256SUMS.txt')==manifest
        for name,data in files.items():
            assert sha256(zip_file.read(name)).digest()==sha256(data).digest()
    return dict(fichiers=len(files),octets_zip=archive.stat().st_size,octets=sum(map(len,files.values())),sha256=sha256(archive.read_bytes()).hexdigest())

def release():
    files=file_map()
    result=write_zip(WORK/'VDL-Lot06-statique-reduit.zip',{'public/'+name:data for name,data in files.items()})
    v4=json.loads((WORK/'preuves/v4-reference.json').read_text('utf8'))
    def identical(name,data):
        return v4.get(name,{}).get('sha256')==sha256(data).hexdigest()
    result.update(max_fichier=max(map(len,files.values())),v4_fichiers=len(v4),v4_octets=sum(row['octets'] for row in v4.values()),communs_identiques=sum(identical(name,data) for name,data in files.items()),retraits=sorted(set(v4)-set(files)),ajouts=sorted(set(files)-set(v4)),modifies=sorted(name for name in files.keys()&v4.keys() if not identical(name,files[name])))
    (WORK/'inventaire-statique.json').write_bytes((json.dumps(result,indent=2,ensure_ascii=False)+'\n').encode())
    return result

def review(extra=()):
    folders=['site','src','tests','v5/reseau','v5/light-network/engine','v5/light-network/tests','v5/material-factory/renders/web','v5/material-factory/manifests','docs/Design/VDL_V5']
    entries={p for folder in folders for p in (ROOT/folder).rglob('*') if p.is_file() and '__pycache__' not in p.parts}
    for name in ['package.json','AGENTS.md','LICENSES.md','scripts/publication-css.cjs','docs/CODEX_HANDOFF.md','docs/IA_CONTRIBUTIONS.md','docs/MEDIAS.md','docs/v5/V5_RISK_REGISTER.md','docs/v5/V5_ROADMAP.md','docs/v5/V5_DATA_AND_MIGRATION_STRATEGY.md','docs/v5/LOT01_STANDARD_PHOTOGRAPHIQUE.md','v5/design-system/chromatic.mjs','v5/design-lab/images/verriere-640.webp','v5/design-lab/images/verriere-1200.webp','v5/light-network/lab/map.mjs','artifacts/v5-lot01/moteur-reference.json','artifacts/v5-lot02/EMPREINTE.md','artifacts/v5-lot04-05-20261211/photos.json','artifacts/v5-phase01-1/preuves/5000-certificats.json.gz']:
        entries.add(ROOT/name)
    entries.update(ROOT/name for name in extra)
    entries.update((ROOT/'v5/design-system/media').glob('*.webp'))
    entries.add(ROOT/'v5/design-system/media/provenance.json')
    entries.update(p for p in WORK.rglob('*') if p.suffix in {'.jpg','.png','.json','.txt','.webm','.md','.html','.wav'} and not p.name.startswith('page@') and p.name!='verification-revue.json')
    result=write_zip(WORK/'VDL-Lot06-revue.zip',{p.relative_to(ROOT).as_posix():p.read_bytes() for p in entries})
    (WORK/'verification-revue.json').write_bytes((json.dumps(result,indent=2)+'\n').encode())
    return result

if __name__=='__main__':
    import sys
    print(json.dumps(review() if '--revue' in sys.argv else release()))

