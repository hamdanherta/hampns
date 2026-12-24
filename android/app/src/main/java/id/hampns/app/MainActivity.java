package id.hampns.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (this.bridge != null) {
            WebView webView = this.bridge.getWebView();
            if (webView != null) {
                webView.addJavascriptInterface(new AndroidFileBridge(this), "HamPNSAndroid");
            }
        }
    }

    private static class AndroidFileBridge {
        private final Context context;

        AndroidFileBridge(Context context) {
            this.context = context;
        }

        @JavascriptInterface
        public String saveFileToDownloads(String fileName, String content, String mimeType) {
            JSONObject res = new JSONObject();
            try {
                String safeName = (fileName == null || fileName.trim().isEmpty())
                        ? "hampns-backup.json"
                        : fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
                String safeMime = (mimeType == null || mimeType.trim().isEmpty())
                        ? "application/json"
                        : mimeType;
                byte[] bytes = (content == null ? "" : content).getBytes(StandardCharsets.UTF_8);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, safeMime);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    ContentResolver resolver = context.getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        throw new Exception("Gagal membuat file di folder Download.");
                    }
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out == null) {
                            throw new Exception("Tidak dapat membuka aliran tulis file.");
                        }
                        out.write(bytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);

                    res.put("ok", true);
                    res.put("location", "Download/" + safeName);
                } else {
                    File dir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    if (dir != null && !dir.exists()) {
                        dir.mkdirs();
                    }
                    File target = new File(dir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(target)) {
                        fos.write(bytes);
                        fos.flush();
                    }
                    res.put("ok", true);
                    res.put("location", target.getAbsolutePath());
                }
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage() != null ? e.getMessage() : "Gagal menyimpan file.");
                } catch (Exception ignored) {
                    return "{\"ok\":false,\"error\":\"Gagal menyimpan file.\"}";
                }
            }
            return res.toString();
        }
    }
}
