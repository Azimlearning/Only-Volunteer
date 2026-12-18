import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../core/demo.dart';
import '../models/app_user.dart';
import 'firestore_service.dart';

/// Demo build only: the visitor's session. There is no Firebase Auth account behind it;
/// it is a flag kept per browser in shared_preferences, so a reload keeps the visitor signed in.
class DemoSession {
  DemoSession._();

  static const _key = 'demo_visitor_signed_in';

  /// True while the demo visitor is signed in. AuthNotifier listens to it.
  static final ValueNotifier<bool> signedIn = ValueNotifier<bool>(false);

  static Future<void> restore() async {
    final prefs = await SharedPreferences.getInstance();
    signedIn.value = prefs.getBool(_key) ?? false;
  }

  static Future<void> start() async {
    signedIn.value = true;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setBool(_key, true);
  }

  static Future<void> end() async {
    signedIn.value = false;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_key);
  }
}

class AuthService {
  AuthService({FirebaseAuth? auth, FirestoreService? firestore})
      : _auth = auth ?? FirebaseAuth.instance,
        _firestore = firestore ?? FirestoreService();

  final FirebaseAuth _auth;
  final FirestoreService _firestore;

  Stream<User?> get authStateChanges => _auth.authStateChanges();

  User? get currentUser => _auth.currentUser;

  Future<UserCredential?> signInWithGoogle() async {
    Demo.guardWrite();
    final googleSignIn = GoogleSignIn();
    final googleUser = await googleSignIn.signIn();
    if (googleUser == null) return null;
    final googleAuth = await googleUser.authentication;
    final credential = GoogleAuthProvider.credential(
      accessToken: googleAuth.accessToken,
      idToken: googleAuth.idToken,
    );
    return _auth.signInWithCredential(credential);
  }

  Future<UserCredential> signInWithEmail(String email, String password) async {
    Demo.guardWrite();
    return _auth.signInWithEmailAndPassword(email: email, password: password);
  }

  Future<UserCredential> signUpWithEmail(String email, String password, {String? displayName}) async {
    Demo.guardWrite();
    final cred = await _auth.createUserWithEmailAndPassword(email: email, password: password);
    if (displayName != null && cred.user != null) {
      await cred.user!.updateDisplayName(displayName);
    }
    return cred;
  }

  Future<void> sendPasswordResetEmail(String email) async {
    Demo.guardWrite();
    await _auth.sendPasswordResetEmail(email: email);
  }

  Future<void> signOut() async {
    if (Demo.enabled) return DemoSession.end();
    await GoogleSignIn().signOut();
    await _auth.signOut();
  }

  Future<AppUser?> getAppUser(String uid) async {
    return _firestore.getUser(uid);
  }

  Future<void> createOrUpdateUser(AppUser user) async {
    Demo.guardWrite();
    await _firestore.setUser(user);
  }
}
