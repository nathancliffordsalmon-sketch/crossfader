package ca.likethefish.tv;

import android.app.Activity;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import org.json.JSONObject;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.ByteArrayOutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import android.view.inputmethod.InputMethodManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import java.util.Collections;

/* Like the Fish TV: shows likethefish.ca full screen on Fire TV, with the remote wired to the experiences.
   The site's own script (site-assets/tv/ltf-tv.js) does the rest; it switches on because of "LTFTV" in the user agent. */
public class MainActivity extends Activity {
    static final String HOME = "https://likethefish.ca/tv/";
    static final String HELPER = "https://cdn.jsdelivr.net/gh/nathancliffordsalmon-sketch/crossfader@main/site-assets/tv/ltf-tv.js";
    /* Runs before the page's own scripts: draw at 1 pixel per CSS pixel (TV boxes report 2, which makes the
       full-screen visualizers paint four times as many pixels and run slowly), then load the remote helper. */
    static final String EARLY = "try{Object.defineProperty(window,'devicePixelRatio',{get:function(){return 1},configurable:true});}catch(e){}"
            + "(function(){function go(){if(window.__ltfTvLoaded)return;window.__ltfTvLoaded=1;var s=document.createElement('script');s.src='" + "HELPER_URL" + "';(document.head||document.documentElement).appendChild(s);}"
            + "if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();";
    static final String RELEASE = "https://github.com/nathancliffordsalmon-sketch/crossfader/releases/download/tv-app/";
    WebView web;
    volatile boolean updating = false;

    void js(String code) { runOnUiThread(() -> web.evaluateJavascript(code, null)); }
    static String q(String s) { return JSONObject.quote(s == null ? "" : s); }
    int myVersion() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; }
    }
    String myVersionName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
    }
    static HttpURLConnection open(String url) throws Exception {
        HttpURLConnection c = null;
        for (int i = 0; i < 6; i++) { // follow GitHub's redirects to its download servers
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setInstanceFollowRedirects(false); c.setConnectTimeout(15000); c.setReadTimeout(30000);
            c.setRequestProperty("User-Agent", "LikeTheFishTV");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) { url = new URL(new URL(url), c.getHeaderField("Location")).toString(); c.disconnect(); continue; }
            return c;
        }
        return c;
    }

    /** The page calls LTFTVNative.showKeyboard() when a text box gets focus: WebView on Fire TV doesn't open it by itself. */
    class Bridge {
        @JavascriptInterface
        public void showKeyboard() {
            runOnUiThread(() -> {
                web.requestFocus();
                InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) imm.showSoftInput(web, InputMethodManager.SHOW_FORCED);
            });
        }

        @JavascriptInterface
        public String appVersion() { return myVersionName() + " (" + myVersion() + ")"; }

        /** Asks GitHub for the newest version; answers through window.ltfTvUpdateInfo({current, currentName, latest, latestName}). */
        @JavascriptInterface
        public void checkUpdate() {
            new Thread(() -> {
                int latest = 0; String latestName = "";
                try {
                    HttpURLConnection c = open(RELEASE + "version.json?t=" + System.currentTimeMillis());
                    InputStream in = c.getInputStream(); ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] buf = new byte[4096]; int n;
                    while ((n = in.read(buf)) > 0) b.write(buf, 0, n);
                    in.close();
                    JSONObject o = new JSONObject(b.toString("UTF-8"));
                    latest = o.optInt("versionCode"); latestName = o.optString("versionName");
                } catch (Exception e) { }
                js("window.ltfTvUpdateInfo&&window.ltfTvUpdateInfo({current:" + myVersion() + ",currentName:" + q(myVersionName()) + ",latest:" + latest + ",latestName:" + q(latestName) + "})");
            }).start();
        }

        /** Downloads the newest app and opens Android's installer. Progress goes to window.ltfTvUpdateState(state, detail). */
        @JavascriptInterface
        public void updateApp() {
            if (updating) return;
            if (Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
                js("window.ltfTvUpdateState&&window.ltfTvUpdateState('permission','')");
                runOnUiThread(() -> {
                    try { startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { }
                });
                return;
            }
            updating = true;
            new Thread(() -> {
                try {
                    File dir = new File(getCacheDir(), "updates"); dir.mkdirs();
                    File apk = new File(dir, "LikeTheFishTV.apk"); if (apk.exists()) apk.delete();
                    HttpURLConnection c = open(RELEASE + "LikeTheFishTV.apk?t=" + System.currentTimeMillis());
                    int total = c.getContentLength(); InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(apk);
                    byte[] buf = new byte[16384]; int n, got = 0, lastPct = -1;
                    while ((n = in.read(buf)) > 0) {
                        out.write(buf, 0, n); got += n;
                        int pct = total > 0 ? (int) (got * 100L / total) : -1;
                        if (pct != lastPct && pct % 10 == 0) { lastPct = pct; js("window.ltfTvUpdateState&&window.ltfTvUpdateState('downloading','" + pct + "')"); }
                    }
                    out.close(); in.close();
                    Uri uri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".updates", apk);
                    Intent i = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                    js("window.ltfTvUpdateState&&window.ltfTvUpdateState('installing','')");
                    runOnUiThread(() -> { try { startActivity(i); } catch (Exception e) { js("window.ltfTvUpdateState&&window.ltfTvUpdateState('error'," + q(e.getMessage()) + ")"); } });
                } catch (Exception e) {
                    js("window.ltfTvUpdateState&&window.ltfTvUpdateState('error'," + q(e.getMessage()) + ")");
                } finally { updating = false; }
            }).start();
        }

        /** Opens the Spotify app for a moment so it shows up as a speaker, then comes back here. */
        @JavascriptInterface
        public void openSpotify() {
            runOnUiThread(() -> {
                Intent i = null;
                for (String p : new String[] { "com.spotify.tv.android", "com.spotify.music" }) {
                    i = getPackageManager().getLaunchIntentForPackage(p);
                    if (i != null) break;
                }
                if (i == null) return;
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                try { startActivity(i); } catch (Exception e) { return; }
                web.postDelayed(() -> {
                    Intent back = new Intent(MainActivity.this, MainActivity.class);
                    back.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT | Intent.FLAG_ACTIVITY_NEW_TASK);
                    try { startActivity(back); } catch (Exception e) { }
                }, 6000);
            });
        }
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON | WindowManager.LayoutParams.FLAG_FULLSCREEN);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        setContentView(web);
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " LTFTV/1.0");
        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(web, true);
        web.addJavascriptInterface(new Bridge(), "LTFTVNative");
        web.setFocusable(true);
        web.setFocusableInTouchMode(true);
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(web, EARLY.replace("HELPER_URL", HELPER), Collections.singleton("https://likethefish.ca"));
        }

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                String scheme = r.getUrl().getScheme();
                return !("https".equals(scheme) || "http".equals(scheme)); // keep web pages inside the app, ignore other links
            }
            @Override
            public void onPageStarted(WebView v, String url, android.graphics.Bitmap icon) {
                v.evaluateJavascript("try{Object.defineProperty(window,'devicePixelRatio',{get:function(){return 1},configurable:true});}catch(e){}", null);
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                v.evaluateJavascript("(function(){if(window.__ltfTvLoaded)return;window.__ltfTvLoaded=1;var s=document.createElement('script');s.src='" + HELPER + "';document.head.appendChild(s);})()", null);
            }
        });
        // No native element full screen: every experience falls back to its own full-window mode, which fills the TV
        // and keeps the remote's key presses going to the page.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) { request.deny(); }
        });

        if (saved != null) web.restoreState(saved);
        else {
            Uri data = getIntent() != null ? getIntent().getData() : null;
            web.loadUrl(data != null ? data.toString() : HOME);
        }
        web.requestFocus();
    }

    void hideBars() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) { super.onWindowFocusChanged(hasFocus); if (hasFocus) hideBars(); }

    @Override
    protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }

    void key(String name) { web.evaluateJavascript("window.ltfTvKey&&window.ltfTvKey('" + name + "')", null); }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        String name = null;
        switch (k) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: case KeyEvent.KEYCODE_MEDIA_PLAY: case KeyEvent.KEYCODE_MEDIA_PAUSE: name = "playpause"; break;
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: case KeyEvent.KEYCODE_MEDIA_NEXT: name = "next"; break;
            case KeyEvent.KEYCODE_MEDIA_REWIND: case KeyEvent.KEYCODE_MEDIA_PREVIOUS: name = "prev"; break;
            case KeyEvent.KEYCODE_MENU: name = "menu"; break;
        }
        if (name != null) { if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) key(name); return true; }
        if (k == KeyEvent.KEYCODE_BACK) {
            if (e.getAction() == KeyEvent.ACTION_UP) {
                // Ask the page first: it leaves full screen or closes a menu if it can.
                web.evaluateJavascript("window.ltfTvBack?window.ltfTvBack():false", (res) -> {
                    if ("true".equals(res)) return;
                    if (web.canGoBack()) web.goBack(); else finish();
                });
            }
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    @Override
    protected void onPause() { super.onPause(); web.onPause(); }
    @Override
    protected void onResume() { super.onResume(); web.onResume(); hideBars(); }
    @Override
    protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
