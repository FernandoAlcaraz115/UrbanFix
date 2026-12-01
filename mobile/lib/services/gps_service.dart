import 'dart:math';
import 'package:flutter/foundation.dart';
import 'package:geolocator/geolocator.dart';
import 'package:geocoding/geocoding.dart';
import '../core/constants/morelia_locations.dart';

class UserLocationResult {
  final double latitude;
  final double longitude;
  final String address;
  final String neighborhood;
  final bool isRealGps;
  final bool isMapPinned;
  final String? errorMessage;

  UserLocationResult({
    required this.latitude,
    required this.longitude,
    required this.address,
    required this.neighborhood,
    this.isRealGps = false,
    this.isMapPinned = false,
    this.errorMessage,
  });
}

class GpsService {
  /// Traduce cualquier par de coordenadas (lat, lon) a calle y colonia usando geocodificación inversa
  static Future<UserLocationResult> reverseGeocodeLocation(
    double latitude,
    double longitude, {
    bool isRealGps = false,
    bool isMapPinned = false,
  }) async {
    String address = 'Punto exacto (${latitude.toStringAsFixed(5)}, ${longitude.toStringAsFixed(5)})';
    String neighborhood = 'Morelia, Michoacán';

    if (!kIsWeb) {
      try {
        final placemarks = await Geocoding().placemarkFromCoordinates(
          latitude,
          longitude,
        );
        if (placemarks.isNotEmpty) {
          final p = placemarks.first;
          final streetParts = <String>[];
          if (p.thoroughfare != null && p.thoroughfare!.trim().isNotEmpty) {
            streetParts.add(p.thoroughfare!.trim());
          } else if (p.street != null && p.street!.trim().isNotEmpty) {
            streetParts.add(p.street!.trim());
          }
          if (p.subThoroughfare != null && p.subThoroughfare!.trim().isNotEmpty) {
            streetParts.add('#${p.subThoroughfare!.trim()}');
          }
          if (streetParts.isNotEmpty) {
            address = streetParts.join(' ');
          }

          if (p.subLocality != null && p.subLocality!.trim().isNotEmpty) {
            neighborhood = p.subLocality!.trim();
          } else if (p.locality != null && p.locality!.trim().isNotEmpty) {
            neighborhood = p.locality!.trim();
          }
        }
      } catch (e) {
        debugPrint('[UrbanFix GPS] Geocodificación inversa no disponible: $e');
      }
    }

    return UserLocationResult(
      latitude: latitude,
      longitude: longitude,
      address: address,
      neighborhood: neighborhood,
      isRealGps: isRealGps,
      isMapPinned: isMapPinned,
    );
  }

  /// Intenta obtener la ubicación GPS real del dispositivo y traducirla a calle/colonia.
  static Future<UserLocationResult> getRealLocation() async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return _fallbackWithError('El GPS está desactivado. Actívalo o marca el punto en el mapa.');
      }

      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          return _fallbackWithError('Permiso de ubicación denegado. Puedes marcar el punto en el mapa.');
        }
      }

      if (permission == LocationPermission.deniedForever) {
        return _fallbackWithError('Permiso de ubicación bloqueado. Puedes marcar el punto en el mapa.');
      }

      final position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 12),
        ),
      );

      return await reverseGeocodeLocation(
        position.latitude,
        position.longitude,
        isRealGps: true,
        isMapPinned: false,
      );
    } catch (e) {
      debugPrint('[UrbanFix GPS] Error obteniendo GPS real: $e');
      return _fallbackWithError('No se pudo obtener señal GPS ahora. Puedes marcar el punto en el mapa.');
    }
  }

  static UserLocationResult _fallbackWithError(String msg) {
    final fallback = MoreliaLocations.catedral;
    return UserLocationResult(
      latitude: fallback.latitude,
      longitude: fallback.longitude,
      address: fallback.address,
      neighborhood: fallback.neighborhood,
      isRealGps: false,
      isMapPinned: false,
      errorMessage: msg,
    );
  }

  /// Ubicación manual o de prueba en zonas conocidas de Morelia
  static Future<UserLocationResult> getPresetLocation(MoreliaLocation preset) async {
    final random = Random();
    final double jitterLat = (random.nextDouble() - 0.5) * 0.0001;
    final double jitterLon = (random.nextDouble() - 0.5) * 0.0001;

    return UserLocationResult(
      latitude: preset.latitude + jitterLat,
      longitude: preset.longitude + jitterLon,
      address: preset.address,
      neighborhood: preset.neighborhood,
      isRealGps: false,
      isMapPinned: false,
    );
  }
}
