import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'local_storage.dart';
import '../models/report_model.dart';
import '../models/user_model.dart';

class AuthResponse {
  final UserModel? user;
  final String? error;
  AuthResponse({this.user, this.error});
}

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  static const String _hostPrefKey = 'urbanfix_server_host';

  /// IP Wi-Fi predeterminada del servidor local (configurable y persistente)
  String _customHost = kIsWeb ? 'localhost:3001' : '192.168.1.95:3001';

  String get currentHost => _customHost;
  String get baseUrl => 'http://$_customHost/api';

  /// Carga la IP guardada previamente en el dispositivo
  Future<void> init() async {
    try {
      final saved = await LocalStorage.read(_hostPrefKey);
      if (saved != null && saved.trim().isNotEmpty) {
        _customHost = saved.trim();
      }
    } catch (e) {
      debugPrint('[UrbanFix API] Error leyendo host guardado: $e');
    }
  }

  /// Guarda la nueva IP del servidor de forma permanente
  Future<void> setServerHost(String host) async {
    final cleaned = host
        .trim()
        .replaceAll('http://', '')
        .replaceAll('https://', '')
        .replaceAll('/api', '');
    if (cleaned.isEmpty) return;
    _customHost = cleaned;
    await LocalStorage.write(_hostPrefKey, _customHost);
  }

  /// Verifica conectividad con el servidor local
  Future<bool> checkHealth() async {
    try {
      final response = await http
          .get(Uri.parse('http://$_customHost/health'))
          .timeout(const Duration(seconds: 4));
      return response.statusCode == 200;
    } catch (_) {
      return false;
    }
  }

  /// Registro de ciudadano en el servidor
  Future<AuthResponse> register({
    required String fullName,
    required String email,
    required String phone,
    required String neighborhood,
    required String password,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/auth/register'),
            headers: {'Content-Type': 'application/json; charset=UTF-8'},
            body: jsonEncode({
              'fullName': fullName,
              'email': email,
              'phone': phone,
              'neighborhood': neighborhood,
              'password': password,
            }),
          )
          .timeout(const Duration(seconds: 8));

      final body = jsonDecode(utf8.decode(response.bodyBytes));
      if (response.statusCode == 201 && body['user'] != null) {
        return AuthResponse(user: UserModel.fromJson(body['user']));
      }
      return AuthResponse(error: body['error'] ?? 'No se pudo completar el registro.');
    } catch (e) {
      return AuthResponse(
        error: 'No se pudo conectar al servidor ($_customHost). Verifica tu Wi-Fi o cambia la IP del servidor.',
      );
    }
  }

  /// Inicio de sesión de ciudadano
  Future<AuthResponse> login({
    required String email,
    required String password,
  }) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/auth/login'),
            headers: {'Content-Type': 'application/json; charset=UTF-8'},
            body: jsonEncode({
              'email': email,
              'password': password,
            }),
          )
          .timeout(const Duration(seconds: 8));

      final body = jsonDecode(utf8.decode(response.bodyBytes));
      if (response.statusCode == 200 && body['user'] != null) {
        return AuthResponse(user: UserModel.fromJson(body['user']));
      }
      return AuthResponse(error: body['error'] ?? 'Credenciales incorrectas.');
    } catch (e) {
      return AuthResponse(
        error: 'No se pudo conectar al servidor ($_customHost). Verifica tu Wi-Fi o cambia la IP del servidor.',
      );
    }
  }

  /// Obtiene los reportes reales desde el servidor
  Future<List<ReportModel>?> getReports() async {
    try {
      final response = await http
          .get(Uri.parse('$baseUrl/reports'))
          .timeout(const Duration(seconds: 5));

      if (response.statusCode == 200) {
        final List<dynamic> data = jsonDecode(utf8.decode(response.bodyBytes));
        return data.map((json) => ReportModel.fromJson(json)).toList();
      }
    } catch (e) {
      debugPrint('[UrbanFix API] Servidor no alcanzable ($baseUrl): $e');
    }
    return null;
  }

  /// Crea un nuevo reporte en el servidor (timeout amplio para fotos reales en Base64)
  Future<ReportModel?> createReport(ReportModel report) async {
    try {
      final response = await http
          .post(
            Uri.parse('$baseUrl/reports'),
            headers: {'Content-Type': 'application/json; charset=UTF-8'},
            body: jsonEncode(report.toJson()),
          )
          .timeout(const Duration(seconds: 15));

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = jsonDecode(utf8.decode(response.bodyBytes));
        return ReportModel.fromJson(data);
      }
    } catch (e) {
      debugPrint('[UrbanFix API] Error enviando reporte ($baseUrl): $e');
    }
    return null;
  }

  /// Suma un apoyo ciudadano (+1) en el servidor
  Future<bool> upvoteReport(String reportId) async {
    try {
      final response = await http
          .post(Uri.parse('$baseUrl/reports/$reportId/upvote'))
          .timeout(const Duration(seconds: 5));

      return response.statusCode == 200;
    } catch (e) {
      debugPrint('[UrbanFix API] Error apoyando reporte: $e');
      return false;
    }
  }
}
