import UIKit
import Capacitor

/// La fenêtre du jeu : tout l'écran, sans barre, et noire dès la première image.
class DonjonViewController: CAPBridgeViewController {
    private let nuit = UIColor(red: 20 / 255, green: 16 / 255, blue: 20 / 255, alpha: 1)

    override var prefersStatusBarHidden: Bool { true }

    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(DonjonPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        // Sans ça, la page est blanche une fraction de seconde avant que le jeu se dessine.
        webView?.isOpaque = false
        webView?.backgroundColor = nuit
        webView?.scrollView.backgroundColor = nuit
        webView?.scrollView.contentInsetAdjustmentBehavior = .never
    }
}
