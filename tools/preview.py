"""Serve the offline game and the evidence bundle for local review."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

DIST=Path(__file__).resolve().parents[1]/'dist'
HTML='text/html; charset=utf-8'
ZIP='application/zip'
PNG='image/png'
LINKS='''<nav aria-label="Arquivos da edição Gênese" style="display:flex;flex-wrap:wrap;gap:8px 13px;margin-top:14px;font-size:12px">
<a style="color:#ffe4aa" href="/baixar/chronos-genese.html">Baixar jogo offline</a>
<a style="color:#ffe4aa" href="/catalogo" target="_blank" rel="noopener">Catálogo dos moradores</a>
<a style="color:#ffe4aa" href="/relatorio" target="_blank" rel="noopener">Capturas e relatório</a>
<a style="color:#ffe4aa" href="/baixar/chronos-genese-fontes.zip">Baixar fontes</a>
</nav>'''
REPORT_LINKS='''<p><a href="/">Jogar Chronos</a> · <a href="/catalogo">Catálogo</a> · <a href="/baixar/chronos-genese.html">Jogo offline</a> · <a href="/baixar/chronos-genese-fontes.zip">Fontes e backup</a> · <a href="/baixar/relatorio-genese.html">Baixar relatório</a></p>'''
CATALOG_LINKS='''<p><a href="/">Jogar Chronos</a> · <a href="/relatorio">Capturas e relatório</a> · <a href="/baixar/catalogo-chronos.html">Baixar catálogo</a> · <a href="/baixar/folha-de-contato.png">Baixar folha de contato</a></p>'''
DOWNLOADS={
    '/baixar/chronos-genese.html':('chronos.html',HTML),
    '/baixar/chronos-genese-fontes.zip':('chronos-genese-fontes.zip',ZIP),
    '/baixar/relatorio-genese.html':('relatorio.html',HTML),
    '/baixar/catalogo-chronos.html':('catalogo.html',HTML),
    '/baixar/folha-de-contato.png':('folha-de-contato.png',PNG)
}
PAGES={
    '/':('chronos.html','      <p class="title-controls">',LINKS+'\n      <p class="title-controls">'),
    '/relatorio':('relatorio.html','<!-- DELIVERY_LINKS -->',REPORT_LINKS),
    '/catalogo':('catalogo.html','<!-- DELIVERY_LINKS -->',CATALOG_LINKS)
}

class PreviewHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond()
    def do_HEAD(self):
        self.respond()
    def respond(self):
        route=urlsplit(self.path).path
        if route=='/favicon.ico':
            self.send_response(204)
            self.end_headers()
            return
        attachment=None
        content_type=HTML
        try:
            if route in DOWNLOADS:
                name,content_type=DOWNLOADS[route]
                body=(DIST/name).read_bytes()
                attachment=route.rsplit('/',1)[1]
            elif route in PAGES:
                name,old,new=PAGES[route]
                body=(DIST/name).read_text().replace(old,new,1).encode()
            else:
                self.send_error(404)
                return
        except FileNotFoundError:
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header('Content-Type',content_type)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Content-Length',str(len(body)))
        if attachment:
            self.send_header('Content-Disposition',f'attachment; filename="{attachment}"')
        self.end_headers()
        if self.command!='HEAD':
            self.wfile.write(body)

if __name__=='__main__':
    ThreadingHTTPServer(('127.0.0.1',8779),PreviewHandler).serve_forever()
