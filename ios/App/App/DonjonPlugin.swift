import UIKit
import Capacitor

/// Ce que le jeu demande au téléphone et que la page ne peut pas faire seule.
@objc(DonjonPlugin)
public class DonjonPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DonjonPlugin"
    public let jsName = "Donjon"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "veille", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "nuageLire", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "nuageEcrire", returnType: CAPPluginReturnPromise)
    ]

    /// La petite réserve iCloud de l'application : 1 Mo, liée au compte Apple du téléphone, sans rien demander au joueur.
    private let nuage = NSUbiquitousKeyValueStore.default
    private var nuagePlein = false

    override public func load() {
        NotificationCenter.default.addObserver(self, selector: #selector(nuageChange(_:)), name: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: nuage)
        nuage.synchronize()
    }

    /// Un autre appareil a joué, ou la réserve vient d'arriver sur un téléphone neuf : la page va regarder.
    @objc private func nuageChange(_ note: Notification) {
        let raison = note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int
        DispatchQueue.main.async {
            if raison == NSUbiquitousKeyValueStoreQuotaViolationChange {
                self.nuagePlein = true
            } else {
                self.bridge?.triggerWindowJSEvent(eventName: "donjonnuage")
            }
        }
    }

    /// Tout ce que la réserve contient. `allume` n'est qu'un indice : iOS ne dit pas avec certitude si la réserve voyage.
    @objc func nuageLire(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            self.nuage.synchronize()
            let valeurs = self.nuage.dictionaryRepresentation.compactMapValues { $0 as? String }
            call.resolve(["valeurs": valeurs, "allume": FileManager.default.ubiquityIdentityToken != nil])
        }
    }

    /// `cle`, `valeur` : une valeur vide libère la place. `ok` est faux si la réserve a débordé depuis la dernière fois.
    @objc func nuageEcrire(_ call: CAPPluginCall) {
        guard let cle = call.getString("cle"), !cle.isEmpty else {
            call.reject("cle manquante")
            return
        }
        let valeur = call.getString("valeur") ?? ""
        DispatchQueue.main.async {
            if valeur.isEmpty {
                self.nuage.removeObject(forKey: cle)
            } else {
                self.nuage.set(valeur, forKey: cle)
            }
            self.nuage.synchronize()
            call.resolve(["ok": !self.nuagePlein])
            self.nuagePlein = false
        }
    }

    /// `allume: true` : l'écran ne s'éteint pas pendant qu'on regarde vivre le donjon.
    @objc func veille(_ call: CAPPluginCall) {
        let allume = call.getBool("allume") ?? false
        DispatchQueue.main.async {
            UIApplication.shared.isIdleTimerDisabled = allume
            call.resolve()
        }
    }
}
