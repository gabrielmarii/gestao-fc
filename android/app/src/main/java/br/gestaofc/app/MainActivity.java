package br.gestaofc.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Abre o jogo (arquivos em assets/www) dentro de um WebView, sem internet.
 * Os arquivos são servidos em https://appassets.androidplatform.net/ para que o
 * localStorage (onde fica o jogo salvo) tenha uma origem fixa entre as versões.
 */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/assets/www/index.html";

    private WebView web;
    private long lastBack = 0;

    // Backup do save: escolher arquivo (restaurar) e "Salvar como" (exportar).
    private static final int REQ_PICK = 41, REQ_CREATE = 42;
    private ValueCallback<Uri[]> pickCb;
    private String pendingExport;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(0xFF0A100D);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                deliverAuth();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri u = request.getUrl();
                if (HOST.equals(u.getHost())) return false;
                // Links externos abrem no navegador do celular.
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;
            }
        });

        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (pickCb != null) pickCb.onReceiveValue(null);
                pickCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try {
                    startActivityForResult(Intent.createChooser(i, "Escolha o backup do save"), REQ_PICK);
                } catch (Exception e) {
                    pickCb = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(), "GFCAndroid");

        setContentView(web);
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START);
        pendingAuth = authQuery(getIntent());
    }

    // Modo online: o login com Google abre no navegador e volta por br.gestaofc.app://auth?code=...
    private String pendingAuth;

    private static String authQuery(Intent i) {
        Uri u = i != null ? i.getData() : null;
        if (u == null || !"br.gestaofc.app".equals(u.getScheme()) || !"auth".equals(u.getHost())) return null;
        String q = u.getEncodedQuery();
        if (q == null) q = u.getEncodedFragment();
        return q != null ? q : "";
    }

    private void deliverAuth() {
        if (pendingAuth == null) return;
        final String js = "(function(q){var n=0;(function t(){if(window.GFCOn){GFCOn.appReturn(q)}else if(n++<50){setTimeout(t,200)}})()})(" + JSONObject.quote(pendingAuth) + ")";
        pendingAuth = null;
        web.evaluateJavascript(js, null);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String q = authQuery(intent);
        if (q != null) { pendingAuth = q; deliverAuth(); }
    }

    /** Chamado pelo jogo (window.GFCAndroid.saveFile) para exportar o save. */
    private class Bridge {
        @JavascriptInterface
        public void saveFile(final String name, final String content) {
            runOnUiThread(() -> {
                pendingExport = content;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/octet-stream");
                i.putExtra(Intent.EXTRA_TITLE, name);
                try {
                    startActivityForResult(i, REQ_CREATE);
                } catch (Exception e) {
                    pendingExport = null;
                    exportDone(false);
                }
            });
        }
    }

    private void exportDone(boolean ok) {
        web.evaluateJavascript("try{bkDone(" + ok + ")}catch(e){}", null);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        Uri uri = (res == RESULT_OK && data != null) ? data.getData() : null;
        if (req == REQ_PICK) {
            if (pickCb != null) pickCb.onReceiveValue(uri != null ? new Uri[]{uri} : null);
            pickCb = null;
        } else if (req == REQ_CREATE) {
            String txt = pendingExport;
            pendingExport = null;
            if (uri == null || txt == null) return;   // usuário cancelou
            boolean ok = false;
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out != null) {
                    out.write(txt.getBytes(StandardCharsets.UTF_8));
                    ok = true;
                }
            } catch (Exception ignored) { }
            exportDone(ok);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    @Override
    protected void onPause() {
        // Salva o jogo quando o app sai da tela (o jogo também salva sozinho).
        web.evaluateJavascript("try{if(window.G&&typeof save==='function')save(true)}catch(e){}", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    public void onBackPressed() {
        // Voltar fecha a janela aberta no jogo; sem janela aberta, dois toques saem do app.
        web.evaluateJavascript(
                "(function(){var m=document.getElementById('modal');" +
                "if(m&&m.innerHTML.trim()&&typeof closeModal==='function'){closeModal();return 1}return 0})()",
                r -> {
                    if ("1".equals(r)) return;
                    long now = System.currentTimeMillis();
                    if (now - lastBack < 2000) finish();
                    else {
                        lastBack = now;
                        Toast.makeText(this, "Toque de novo em voltar para sair", Toast.LENGTH_SHORT).show();
                    }
                });
    }

    @Override
    protected void onDestroy() {
        if (web != null) web.destroy();
        super.onDestroy();
    }
}
