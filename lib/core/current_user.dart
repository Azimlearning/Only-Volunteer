import 'package:firebase_auth/firebase_auth.dart';
import 'demo.dart';

/// Who is signed in: the Firebase Auth user normally, the invented visitor in the demo build (which has no Auth account).
/// Screens read the user id, email and name from here instead of FirebaseAuth.instance.
class CurrentUser {
  CurrentUser._();

  static String? get uid => Demo.enabled ? Demo.visitorUid : FirebaseAuth.instance.currentUser?.uid;

  static String? get email => Demo.enabled ? Demo.visitorEmail : FirebaseAuth.instance.currentUser?.email;

  static String? get displayName => Demo.enabled ? Demo.visitorName : FirebaseAuth.instance.currentUser?.displayName;
}
