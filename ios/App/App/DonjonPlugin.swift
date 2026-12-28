import UIKit
import Capacitor

/// Ce que le jeu demande au téléphone et que la page ne peut pas faire seule.
@objc(DonjonPlugin)
public class DonjonPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DonjonPlugin"
    public let jsName = "Donjon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "veille", returnType: CAPPluginReturnPromise)
    ]

    /// `allume: true` : l'écran ne s'éteint pas pendant qu'on regarde vivre le donjon.
    @objc func veille(_ call: CAPPluginCall) {
        let allume = call.getBool("allume") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = allume
            call.resolve()
        }
    }
}
