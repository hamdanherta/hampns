package id.hampns.app;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import androidx.core.content.FileProvider;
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

        @JavascriptInterface
        public String saveImageToGallery(String fileName, String base64Data, String mimeType) {
            JSONObject res = new JSONObject();
            try {
                String safeName = (fileName == null || fileName.trim().isEmpty())
                        ? "hampns-iq.jpg"
                        : fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
                String safeMime = (mimeType == null || mimeType.trim().isEmpty())
                        ? "image/jpeg"
                        : mimeType;
                byte[] bytes = Base64.decode(base64Data == null ? "" : base64Data, Base64.DEFAULT);

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Images.Media.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Images.Media.MIME_TYPE, safeMime);
                    values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/HamPNS");
                    values.put(MediaStore.Images.Media.IS_PENDING, 1);

                    ContentResolver resolver = context.getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
                    if (uri == null) {
                        throw new Exception("Gagal menyimpan gambar ke Galeri.");
                    }
                    try (OutputStream out = resolver.openOutputStream(uri)) {
                        if (out == null) {
                            throw new Exception("Tidak dapat membuka aliran tulis gambar.");
                        }
                        out.write(bytes);
                        out.flush();
                    }
                    values.clear();
                    values.put(MediaStore.Images.Media.IS_PENDING, 0);
                    resolver.update(uri, values, null, null);

                    res.put("ok", true);
                    res.put("location", "Pictures/HamPNS/" + safeName);
                } else {
                    File dir = new File(
                            Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES),
                            "HamPNS"
                    );
                    if (!dir.exists()) {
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
                    res.put("error", e.getMessage() != null ? e.getMessage() : "Gagal menyimpan gambar.");
                } catch (Exception ignored) {
                    return "{\"ok\":false,\"error\":\"Gagal menyimpan gambar.\"}";
                }
            }
            return res.toString();
        }

        @JavascriptInterface
        public String shareImage(String fileName, String base64Data, String title, String text) {
            JSONObject res = new JSONObject();
            try {
                String safeName = (fileName == null || fileName.trim().isEmpty())
                        ? "hampns-iq.jpg"
                        : fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
                byte[] bytes = Base64.decode(base64Data == null ? "" : base64Data, Base64.DEFAULT);

                File cacheFile = new File(context.getCacheDir(), safeName);
                try (FileOutputStream fos = new FileOutputStream(cacheFile)) {
                    fos.write(bytes);
                    fos.flush();
                }

                Uri uri = FileProvider.getUriForFile(
                        context,
                        context.getPackageName() + ".fileprovider",
                        cacheFile
                );

                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("image/jpeg");
                shareIntent.putExtra(Intent.EXTRA_STREAM, uri);
                if (title != null && !title.isEmpty()) {
                    shareIntent.putExtra(Intent.EXTRA_SUBJECT, title);
                }
                if (text != null && !text.isEmpty()) {
                    shareIntent.putExtra(Intent.EXTRA_TEXT, text);
                }
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                Intent chooser = Intent.createChooser(shareIntent, "Bagikan Kartu Skor IQ");
                chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(chooser);

                res.put("ok", true);
            } catch (Exception e) {
                try {
                    res.put("ok", false);
                    res.put("error", e.getMessage() != null ? e.getMessage() : "Gagal membagikan gambar.");
                } catch (Exception ignored) {
                    return "{\"ok\":false,\"error\":\"Gagal membagikan gambar.\"}";
                }
            }
            return res.toString();
        }
    }
}
