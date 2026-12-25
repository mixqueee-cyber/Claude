package id.caridut.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Tanpa ini, tombol kembali langsung menutup aplikasi dari halaman mana pun.
        getOnBackPressedDispatcher().addCallback(
            this,
            new OnBackPressedCallback(true) {
                @Override
                public void handleOnBackPressed() {
                    if (bridge != null && bridge.getWebView().canGoBack()) {
                        bridge.getWebView().goBack();
                    } else {
                        moveTaskToBack(true);
                    }
                }
            }
        );
    }
}
