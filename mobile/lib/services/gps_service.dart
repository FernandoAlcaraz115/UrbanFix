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
  final String? errorMessage;

  UserLocationResult({
    required this.latitude,
    required this.longitude,
    required this.address,
    required this.neighborhood,
    this.isRealGps = false,
    this.errorMessage,
  });
}

class GpsService {
  /// Intenta obtener la ubicación GPS real del dispositivo y traducirla a calle/colonia.
  static Future<UserLocationResult> getRealLocation() async {
    try {
      final serviceEnabled = await Geolocator.isLocationServiceEnabled();
      if (!serviceEnabled) {
        return _fallbackWithError('El GPS está desactivado en tu dispositivo. Actívalo o elige una zona.');
      }

      LocationPermission permission = await Geolocator.checkPermission();
      if (permission == LocationPermission.denied) {
        permission = await Geolocator.requestPermission();
        if (permission == LocationPermission.denied) {
          return _fallbackWithError('Permiso de ubicación denegado. Puedes otorgarlo en Ajustes.');
        }
      }

      if (permission == LocationPermission.deniedForever) {
        return _fallbackWithError('Permiso de ubicación bloqueado permanentemente. Habilítalo en Ajustes.');
      }

      final position = await Geolocator.getCurrentPosition(
        locationSettings: const LocationSettings(
          accuracy: LocationAccuracy.high,
          timeLimit: Duration(seconds: 12),
        ),
      );

      String address = 'Ubicación GPS (${position.latitude.toStringAsFixed(5)}, ${position.longitude.toStringAsFixed(5)})';
      String neighborhood = 'Morelia, Michoacán';

      // Geocodificación inversa para obtener calle y colonia reales en Android/iOS
      if (!kIsWeb) {
        try {
          final placemarks = await Geocoding().placemarkFromCoordinates(
            position.latitude,
            position.longitude,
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
        latitude: position.latitude,
        longitude: position.longitude,
        address: address,
        neighborhood: neighborhood,
        isRealGps: true,
      );
    } catch (e) {
      debugPrint('[UrbanFix GPS] Error obteniendo GPS real: $e');
      return _fallbackWithError('No se pudo obtener señal GPS ahora. Usando ubicación de respaldo.');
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
    );
  }
}
