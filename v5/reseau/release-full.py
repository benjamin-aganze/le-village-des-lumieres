"""Build the complete local release package from an explicit public inventory."""
import json
from hashlib import sha256
from pathlib import Path, PurePosixPath
from zipfile import ZipFile
import sys
from importlib import import_module

sys.dont_write_bytecode=True

base=import_module('lot06')
ROOT=base.ROOT
OUTPUT=ROOT/'artifacts/v5-final-release-unblock'
CONTRACT=json.loads((ROOT/'v5/reseau/distribution-v4.json').read_text('utf8'))
BUREAU=CONTRACT['bureau']
CSP=base.CSP.replace("connect-src 'self'",
    f"connect-src 'self' {BUREAU}/visites/v1/ {BUREAU}/visites/v12/ "
    f"{BUREAU}/publications/v1/ {BUREAU.replace('https:','wss:')}/publications/v1/celebrations/production")
HEADERS=base.HEADERS.replace(base.CSP,CSP).replace(
    '  Cache-Control: no-cache','  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Cache-Control: public, max-age=0, must-revalidate')

def include(manifest):
    files={}
    for line in manifest.read_text('utf8').splitlines():
        if not line or line.startswith('#'): continue
        source,sep,dest=line.partition(' -> ')
        p=PurePosixPath(source)
        assert not p.is_absolute() and '..' not in p.parts
        public=PurePosixPath(dest) if sep else p.relative_to('site') if p.parts[0]=='site' else p
        assert not public.is_absolute() and '..' not in public.parts
        assert str(public) not in files
        files[str(public)]=(ROOT/p).read_bytes()
    return files

def replace(html, token, new):
    if html.count(token)!=1: raise ValueError('Ancre de publication absente ou ambiguë : '+token)
    return html.replace(token,new)

def public_files():
    files=include(ROOT/'v5/reseau/public-complet.txt')
    html=files['index.html'].decode('utf8')
    html=replace(html,'<html lang="fr">','<html lang="fr" data-materials="public">')
    html=replace(html,'<script defer src="v2-integrated/publication.js" data-channel="embedded"></script>',CONTRACT['scripts'])
    html=replace(html,'<script defer src="v2-integrated/village-core.js">',
        '<script defer src="/v5/reseau/photo-compat.js"></script>\n  <script defer src="v2-integrated/village-core.js">')
    html=replace(html,'<!-- Choix des visites -->',CONTRACT['links'])
    html=replace(html,'</footer>',CONTRACT['notice']+'</footer>')
    html=replace(html,'</head>','  <link rel="stylesheet" href="/visites-v12.css">\n'
        '  <link rel="stylesheet" href="/v5/reseau/edition-finale.css">\n'
        '  <link rel="stylesheet" href="/v5/reseau/finition.css">\n</head>')
    html=replace(html,'</body>','  <script type="module" src="/v5/reseau/route.mjs"></script>\n'
        '  <script type="module" src="/v5/reseau/village-final.mjs"></script>\n</body>')
    files['index.html']=html.encode()
    files['v2-integrated/publication.js']+=CONTRACT['loader'].encode()
    files['_headers']=HEADERS.encode()
    files['_redirects']=CONTRACT['redirects'].encode()
    files['DROITS.txt']=base.NOTICE.encode()
    assert len(files)<=20000 and all(len(x)<=25*2**20 for x in files.values())
    for name in files:
        assert not any(part in {'tests','docs','artifacts','workers','fixtures','functions','design-lab','material-factory'} for part in name.split('/')),name
        assert name not in {'visites-v11.js','visites-v11.css'}
    assert b'Object.freeze({enabled:false})' in files['v2-integrated/village-core.js']
    return files

def compare(files,reference):
    return { 'identiques':sorted(name for name in files.keys()&reference.keys() if sha256(files[name]).hexdigest()==reference[name]['sha256']),
             'modifies':sorted(name for name in files.keys()&reference.keys() if sha256(files[name]).hexdigest()!=reference[name]['sha256']),
             'ajoutes':sorted(files.keys()-reference.keys()), 'exclus':sorted(reference.keys()-files.keys()) }

def reference_reduit():
    archive=ROOT/'artifacts/v5-lot06-20261212/VDL-Lot06-statique-reduit.zip'
    if not archive.is_file():
        return json.loads((OUTPUT/'preuves/reduit-fichiers.json').read_text('utf8'))
    with ZipFile(archive) as z:
        return {name.removeprefix('public/'):{'sha256':sha256(z.read(name)).hexdigest(),'octets':z.getinfo(name).file_size}
                for name in z.namelist() if name.startswith('public/')}

def build():
    files=public_files()
    index={name:{'sha256':sha256(data).hexdigest(),'octets':len(data)} for name,data in sorted(files.items())}
    reference=json.loads((OUTPUT/'preuves/v4-publie-fichiers.json').read_text('utf8'))
    reduced=reference_reduit()
    (OUTPUT/'preuves/reduit-fichiers.json').write_bytes((json.dumps(reduced,indent=2)+'\n').encode())
    info=base.write_zip(OUTPUT/'VDL-V5-statique-complet.zip',{'public/'+name:data for name,data in files.items()})
    info.update(max_fichier=max(map(len,files.values())),reference_v4=CONTRACT['archive'],v4=compare(files,reference),reduit=compare(files,reduced),fichiers_publics=index)
    (OUTPUT/'inventaire-statique.json').write_bytes((json.dumps(info,indent=2,ensure_ascii=False)+'\n').encode())
    return {key:info[key] for key in ('sha256','fichiers','octets','max_fichier')}

def review():
    base.WORK=OUTPUT
    result=base.review(('docs/GUIRLANDE_PUBLICATION.md','docs/CARNET_DES_VISITES.md','docs/v5/V5_CURRENT_STATE_AUDIT.md'))
    (OUTPUT/'VDL-Lot06-revue.zip').replace(OUTPUT/'VDL-V5-reception.zip')
    return result

if __name__=='__main__':
    print(json.dumps(review() if '--revue' in sys.argv else build()))
