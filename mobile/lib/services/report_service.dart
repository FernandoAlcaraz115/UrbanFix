import 'package:flutter/foundation.dart';
import '../models/report_model.dart';
import '../models/category_model.dart';
import 'duplicate_detector_service.dart';
import 'api_service.dart';
import 'auth_service.dart';

class ReportService extends ChangeNotifier {
  static final ReportService _instance = ReportService._internal();
  factory ReportService() => _instance;

  final ApiService _apiService = ApiService();
  final AuthService _authService = AuthService();

  ReportService._internal();

  final List<ReportModel> _reports = [];

  List<ReportModel> get reports => List.unmodifiable(_reports);

  /// Filtra los reportes enviados por el ciudadano con sesión activa
  List<ReportModel> get myReports {
    final user = _authService.currentUser;
    if (user == null) return [];
    return _reports.where((r) {
      if (r.citizenId != null && r.citizenId == user.id) return true;
      if (r.citizenEmail.isNotEmpty && r.citizenEmail.toLowerCase() == user.email.toLowerCase()) return true;
      return r.citizenName.toLowerCase() == user.fullName.toLowerCase();
    }).toList();
  }

  int get totalResolved => _reports.where((r) => r.status == 'resolved').length;
  int get totalActive => _reports.where((r) => r.status != 'resolved').length;

  /// Sincroniza la lista real desde el servidor (soporta 0 reportes)
  Future<bool> syncWithServer() async {
    final liveReports = await _apiService.getReports();
    if (liveReports != null) {
      _reports.clear();
      _reports.addAll(liveReports);
      notifyListeners();
      return true;
    }
    return false;
  }

  /// Verifica si existe un reporte duplicado a menos de 35 metros
  DuplicateCheckResult checkDuplicate({
    required double lat,
    required double lon,
    required String categoryId,
  }) {
    return DuplicateDetectorService.checkNearbyDuplicates(
      userLat: lat,
      userLon: lon,
      categoryId: categoryId,
      activeReports: _reports,
      radiusMeters: 35.0,
    );
  }

  /// Registra un nuevo reporte y devuelve true si se sincronizó en vivo con el servidor
  Future<bool> addReport(ReportModel report) async {
    final createdReport = await _apiService.createReport(report);
    if (createdReport != null) {
      _reports.insert(0, createdReport);
      notifyListeners();
      return true;
    } else {
      // Respaldo local si el servidor no respondió
      _reports.insert(0, report);
      notifyListeners();
      return false;
    }
  }

  /// Suma apoyo (+1 voto ciudadano) a un reporte existente
  void upvoteReport(String reportId) {
    final index = _reports.indexWhere((r) => r.id == reportId);
    if (index != -1) {
      _reports[index].upvotesCount++;
      _reports[index].history.add(
        ReportHistoryItem(
          status: _reports[index].status,
          date: DateTime.now(),
          note: 'Apoyo ciudadano (+1) sumado por vecino en la misma zona',
        ),
      );
      notifyListeners();
      _apiService.upvoteReport(reportId);
    }
  }

  CategoryModel getCategory(String categoryId) {
    return CategoryModel.defaults.firstWhere(
      (c) => c.id == categoryId,
      orElse: () => CategoryModel.defaults.last,
    );
  }
}
