import 'dart:convert';
import 'package:flutter/foundation.dart';
import '../models/user_model.dart';
import 'api_service.dart';
import 'local_storage.dart';

class AuthService extends ChangeNotifier {
  static final AuthService _instance = AuthService._internal();
  factory AuthService() => _instance;
  AuthService._internal();

  static const String _userPrefKey = 'urbanfix_logged_user';
  final ApiService _api = ApiService();

  UserModel? _currentUser;

  UserModel? get currentUser => _currentUser;
  bool get isLoggedIn => _currentUser != null;

  Future<void> init() async {
    try {
      final raw = await LocalStorage.read(_userPrefKey);
      if (raw != null && raw.isNotEmpty) {
        _currentUser = UserModel.fromJson(jsonDecode(raw));
        notifyListeners();
      }
    } catch (e) {
      debugPrint('[UrbanFix Auth] Error restaurando sesión: $e');
    }
  }

  Future<void> _saveUser(UserModel user) async {
    _currentUser = user;
    await LocalStorage.write(_userPrefKey, jsonEncode(user.toJson()));
    notifyListeners();
  }

  Future<String?> login({
    required String email,
    required String password,
  }) async {
    final result = await _api.login(email: email, password: password);
    if (result.user != null) {
      await _saveUser(result.user!);
      return null;
    }
    return result.error ?? 'Error al iniciar sesión.';
  }

  Future<String?> register({
    required String fullName,
    required String email,
    required String phone,
    required String neighborhood,
    required String password,
  }) async {
    final result = await _api.register(
      fullName: fullName,
      email: email,
      phone: phone,
      neighborhood: neighborhood,
      password: password,
    );
    if (result.user != null) {
      await _saveUser(result.user!);
      return null;
    }
    return result.error ?? 'Error al registrar cuenta.';
  }

  Future<void> logout() async {
    _currentUser = null;
    await LocalStorage.remove(_userPrefKey);
    notifyListeners();
  }
}
