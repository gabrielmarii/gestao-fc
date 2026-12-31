package br.gestaofc.app;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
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
    private static final String PREF_ORI = "tela";

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        applyOrientation(getPreferences(MODE_PRIVATE).getString(PREF_ORI, "auto"));

        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .setDomain(HOST)
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        web = new WebView(this);
        web.setBackgroundColor(0xFF0B1030);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setTextZoom(100);
        // Respeita a largura pedida pela página: deitado, o jogo usa o layout de notebook reduzido.
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);

        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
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
        // Teclado e controle: as teclas só chegam ao jogo com o foco nele.
        web.setFocusableInTouchMode(true);
        web.requestFocus();
        applyBars();
        if (savedInstanceState != null) web.restoreState(savedInstanceState);
        else web.loadUrl(START);
    }

    /** Posição da tela escolhida em Config.: "auto" (segue o celular), "pe" ou "deitado". */
    private void applyOrientation(String mode) {
        setRequestedOrientation(
                "pe".equals(mode) ? ActivityInfo.SCREEN_ORIENTATION_USER_PORTRAIT
                : "deitado".equals(mode) ? ActivityInfo.SCREEN_ORIENTATION_USER_LANDSCAPE
                : ActivityInfo.SCREEN_ORIENTATION_FULL_USER);
    }

    /** Celular deitado: esconde as barras do sistema (voltam ao deslizar da borda) para sobrar altura. */
    @SuppressWarnings("deprecation")
    private void applyBars() {
        Configuration c = getResources().getConfiguration();
        boolean hide = c.orientation == Configuration.ORIENTATION_LANDSCAPE && c.smallestScreenWidthDp < 600;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController ic = getWindow().getInsetsController();
            if (ic == null) return;
            ic.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            if (hide) ic.hide(WindowInsets.Type.systemBars());
            else ic.show(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(hide
                    ? View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    : View.SYSTEM_UI_FLAG_VISIBLE);
        }
    }

    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        applyBars();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyBars();
    }

    /** Funções chamadas pelo jogo em window.GFCAndroid. */
    private class Bridge {
        @JavascriptInterface
        public void setOrientation(final String mode) {
            runOnUiThread(() -> {
                getPreferences(MODE_PRIVATE).edit().putString(PREF_ORI, mode).apply();
                applyOrientation(mode);
            });
        }

        /** Exporta o save. */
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
                "(function(){if(document.getElementById('guia')&&typeof guEnd==='function'){guEnd();return 1}" +
                "if(typeof MMO!=='undefined'&&MMO){mmClose();return 1}" +
                "var m=document.getElementById('modal');" +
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
