package id.caridut.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final String TUTUP_DIALOG =
        "(() => { const d = document.querySelector('dialog[open]'); if (d) d.close(); return Boolean(d); })()";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    if (bridge == null) {
                        moveTaskToBack(true);
                        return;
                    }
                    // Tombol kembali menutup dialog dulu, lalu mundur satu halaman, baru keluar dari aplikasi.
                    bridge.getWebView().evaluateJavascript(TUTUP_DIALOG, tertutup -> {
                        if ("true".equals(tertutup)) return;
                        if (bridge.getWebView().canGoBack()) bridge.getWebView().goBack();
                        else moveTaskToBack(true);
                    });
                }
            }
        );
    }
}
