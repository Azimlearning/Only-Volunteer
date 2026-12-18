import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/foundation.dart';
import '../core/demo.dart';
import '../models/app_user.dart';
import '../services/auth_service.dart';
import '../services/firestore_service.dart';

/// Single source of auth state for the app. Listen to [authStateChanges] and
/// use [currentUser] / [appUser] in router redirect and screens.
class AuthNotifier extends ChangeNotifier {
  AuthNotifier({
    AuthService? authService,
    FirestoreService? firestoreService,
  })  : _auth = authService ?? AuthService(),
        _firestore = firestoreService ?? FirestoreService() {
    if (Demo.enabled) {
      // Demo build: no Firebase Auth. The visitor session lives in DemoSession (shared_preferences).
      DemoSession.signedIn.addListener(_onDemoSessionChanged);
      DemoSession.restore().whenComplete(() {
        _authInitialized = true;
        _onDemoSessionChanged();
      });
      return;
    }
    _subscription = _auth.authStateChanges.listen(_onAuthStateChanged);
  }

  void _onDemoSessionChanged() {
    _appUser = DemoSession.signedIn.value ? Demo.visitor : null;
    _appUserLoaded = _appUser != null;
    notifyListeners();
  }

  /// Demo build only: sign in as the invented demo visitor (kept per browser until sign-out).
  Future<void> signInAsDemoVisitor() => DemoSession.start();

  final AuthService _auth;
  final FirestoreService _firestore;
  StreamSubscription<User?>? _subscription;

  User? _firebaseUser;
  AppUser? _appUser;
  bool _appUserLoaded = false;
  bool _authInitialized = false;

  User? get currentUser => _firebaseUser;
  AppUser? get appUser => _appUser;
  /// Use this (not [currentUser]) for "is someone signed in": in the demo build the visitor has no Firebase user.
  bool get isLoggedIn => Demo.enabled ? DemoSession.signedIn.value : _firebaseUser != null;
  bool get appUserLoaded => _appUserLoaded;
  /// True after first authStateChanges emission (persisted session restored)
  bool get authInitialized => _authInitialized;

  Future<void> _onAuthStateChanged(User? user) async {
    _authInitialized = true;
    _firebaseUser = user;
    _appUserLoaded = false;
    _appUser = null;
    if (user != null) {
      _appUser = await _firestore.getUser(user.uid);
      _appUserLoaded = true;
    }
    notifyListeners();
  }

  /// Call after creating/updating AppUser (e.g. after role selection) to refresh.
  Future<void> refreshAppUser() async {
    if (Demo.enabled) {
      _onDemoSessionChanged();
      return;
    }
    if (_firebaseUser == null) return;
    _appUser = await _firestore.getUser(_firebaseUser!.uid);
    notifyListeners();
  }

  @override
  void dispose() {
    if (Demo.enabled) DemoSession.signedIn.removeListener(_onDemoSessionChanged);
    _subscription?.cancel();
    super.dispose();
  }
}
