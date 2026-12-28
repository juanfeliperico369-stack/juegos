package com.onezero.archivo;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** La pantalla: muestra el juego empacado y le presta lo que un navegador no puede hacer (guardar un archivo, compartir, el botón atrás). */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int ELIGE = 1, GUARDA = 2, CAMARA = 3;
    private WebView web; private FrameLayout marco; private ValueCallback<Uri[]> eleccion; private PermissionRequest camara; private String porGuardar;

    @SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        marco = new FrameLayout(this); marco.setBackgroundColor(getColor(R.color.fondo)); web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); web.setOverScrollMode(View.OVER_SCROLL_NEVER); marco.addView(web); setContentView(marco);
        marco.setOnApplyWindowInsetsListener((v, x) -> {
            if (Build.VERSION.SDK_INT >= 30) { Insets s = x.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; }
            v.setPadding(x.getSystemWindowInsetLeft(), x.getSystemWindowInsetTop(), x.getSystemWindowInsetRight(), x.getSystemWindowInsetBottom()); return x.consumeSystemWindowInsets();
        });
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
        web.addJavascriptInterface(new Puente(), "Nativo"); web.setWebViewClient(new Cliente()); web.setWebChromeClient(new Cromo());
        if (b == null || web.restoreState(b) == null) web.loadUrl("https://" + HOST + "/index.html");
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
    }
    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { marco.removeView(web); web.destroy(); super.onDestroy(); }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() { atras(); }
    /** El juego decide a dónde volver. Si ya está en el corredor, la app pasa al fondo sin perder nada. */
    private void atras() { web.evaluateJavascript("window.ArchivoAtras?ArchivoAtras():false", r -> { if ("false".equals(r)) moveTaskToBack(true); }); }

    @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) {
        super.onRequestPermissionsResult(q, p, r); if (q != CAMARA || camara == null) return; PermissionRequest c = camara; camara = null;
        if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) c.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else c.deny();
    }
    @Override protected void onActivityResult(int q, int r, Intent x) {
        super.onActivityResult(q, r, x); Uri u = r == RESULT_OK && x != null ? x.getData() : null;
        if (q == ELIGE && eleccion != null) { eleccion.onReceiveValue(u == null ? null : new Uri[]{u}); eleccion = null; }
        if (q == GUARDA && u != null && porGuardar != null) { try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { if (o != null) o.write(porGuardar.getBytes(StandardCharsets.UTF_8)); } catch (IOException | SecurityException e) { android.widget.Toast.makeText(this, e.getLocalizedMessage(), android.widget.Toast.LENGTH_LONG).show(); } porGuardar = null; }
    }

    private final class Puente {
        @JavascriptInterface public void guarda(String t) { if (t == null || t.length() > 2_000_000) return; runOnUiThread(() -> { porGuardar = t; abre(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, "archivo-de-juegos.json"), GUARDA); }); }
        @JavascriptInterface public void comparte(String t) { if (t == null || t.length() > 8000) return; runOnUiThread(() -> startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), getString(R.string.compartir)))); }
    }
    @SuppressWarnings("deprecation") private boolean abre(Intent x, int q) { try { startActivityForResult(x, q); return true; } catch (ActivityNotFoundException e) { return false; } }

    private final class Cliente extends WebViewClient {
        /** Solo existe lo que viene dentro de la app. Cualquier otra dirección recibe un 404 sin tocar la red. */
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest p) {
            Uri u = p.getUrl(); if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && "/index.html".equals(u.getPath())) try { return new WebResourceResponse("text/html", "utf-8", getAssets().open("index.html")); } catch (IOException e) { throw new IllegalStateException(e); }
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null; return new WebResourceResponse("text/plain", "utf-8", 404, "No", null, new ByteArrayInputStream(new byte[0]));
        }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest p) {
            Uri u = p.getUrl(); if (HOST.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) && p.hasGesture()) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { /* no hay navegador */ } return true;
        }
    }
    private final class Cromo extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest p) { runOnUiThread(() -> { boolean v = false; for (String r : p.getResources()) v |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r); if (!v || !HOST.equals(p.getOrigin().getHost())) { p.deny(); return; } if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) p.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE}); else { camara = p; requestPermissions(new String[]{Manifest.permission.CAMERA}, CAMARA); } }); }
        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams q) { if (eleccion != null) eleccion.onReceiveValue(null); eleccion = c; if (!abre(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), ELIGE)) { eleccion = null; return false; } return true; }
    }
}
