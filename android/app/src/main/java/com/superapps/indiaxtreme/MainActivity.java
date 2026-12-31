package com.superapps.indiaxtreme;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Insets;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.DisplayCutout;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.util.Arrays;

/** One full-screen WebView that runs the game from the APK's own files (the /web folder). Works offline. */
public class MainActivity extends Activity {
    private static final String START = "file:///android_asset/www/index.html";
    private static final int BOARD = 0xFF141519;

    private FrameLayout root;
    private WebView web;
    private static volatile String sides = "0,0"; // camera side widths in page pixels: left,right

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        root.setBackgroundColor(BOARD);
        web = new WebView(this);
        web.setBackgroundColor(BOARD);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        setupWeb();
        keepClearOfCamera();
        keepEdgesForGame();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        fastScreen();
        web.loadUrl(START);
    }

    private void setupWeb() {
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true); // money, cars and stars live in localStorage
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportZoom(false);
        s.setTextZoom(100); // the game has its own Big text switch
        if (Build.VERSION.SDK_INT >= 33) s.setAlgorithmicDarkeningAllowed(false);
        else if (Build.VERSION.SDK_INT >= 29) s.setForceDark(WebSettings.FORCE_DARK_OFF);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        web.addJavascriptInterface(new Bridge(), "CarNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (url.toString().startsWith("file:///android_asset/")) return false;
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, url)); // WhatsApp opens in its own app
                } catch (ActivityNotFoundException e) {
                    // nothing on this phone can open it
                }
                return true;
            }
        });
    }

    /** The picture fills the whole screen. The page is told how wide the camera side is and keeps buttons clear of it.
     *  The page also shrinks above the keyboard. */
    private void keepClearOfCamera() {
        root.setOnApplyWindowInsetsListener((v, in) -> {
            int left = 0, right = 0, bottom = 0;
            if (Build.VERSION.SDK_INT >= 28) {
                DisplayCutout cut = in.getDisplayCutout();
                if (cut != null) {
                    left = cut.getSafeInsetLeft();
                    right = cut.getSafeInsetRight();
                }
            }
            if (Build.VERSION.SDK_INT >= 30) {
                Insets keys = in.getInsets(WindowInsets.Type.ime());
                bottom = keys.bottom;
            }
            v.setPadding(0, 0, 0, bottom);
            float d = getResources().getDisplayMetrics().density;
            String now = Math.round(left / d) + "," + Math.round(right / d);
            if (!now.equals(sides)) {
                sides = now;
                if (web != null) web.evaluateJavascript("window.__inset&&window.__inset(" + now + ")", null);
            }
            return in;
        });
    }

    /** Thumbs rest near the screen edges, where Android listens for its back swipe. Keep the lower part for the game. */
    private void keepEdgesForGame() {
        if (Build.VERSION.SDK_INT < 29) return;
        web.addOnLayoutChangeListener((v, l, t, r, b, ol, ot, or, ob) -> {
            float d = getResources().getDisplayMetrics().density;
            int w = r - l, h = b - t, strip = Math.round(48 * d), tall = Math.round(200 * d); // Android allows 200dp a side
            v.setSystemGestureExclusionRects(Arrays.asList(new Rect(0, Math.max(0, h - tall), strip, h), new Rect(w - strip, Math.max(0, h - tall), w, h)));
        });
    }

    /** Ask for the screen's fastest refresh rate; the game settles on what the phone can hold. */
    private void fastScreen() {
        if (Build.VERSION.SDK_INT < 23) return;
        android.view.Display.Mode best = null;
        android.view.Display d = getWindowManager().getDefaultDisplay();
        for (android.view.Display.Mode m : d.getSupportedModes()) {
            if (m.getPhysicalWidth() != d.getMode().getPhysicalWidth()) continue;
            if (best == null || m.getRefreshRate() > best.getRefreshRate()) best = m;
        }
        if (best == null) return;
        WindowManager.LayoutParams p = getWindow().getAttributes();
        p.preferredDisplayModeId = best.getModeId();
        getWindow().setAttributes(p);
    }

    private void hideBars() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) hideBars();
    }

    private void goBack() {
        if (web == null) return;
        web.evaluateJavascript("(window.__back&&window.__back())?1:0", answer -> {
            if (!"1".equals(answer)) moveTaskToBack(true);
        });
    }

    @Override
    public void onBackPressed() {
        goBack(); // Android 12 and older come through here
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onPause() {
        if (web != null) web.onPause(); // the race pauses itself when the page is hidden
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            root.removeView(web);
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }

    /** What the game can ask the phone, as CarNative.name(). */
    static final class Bridge {
        @JavascriptInterface
        public String insets() {
            return sides;
        }

        @JavascriptInterface
        public String shareLink() {
            return BuildConfig.SHARE_LINK;
        }
    }
}
