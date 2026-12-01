import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:latlong2/latlong.dart';
import '../core/constants/app_colors.dart';
import '../services/gps_service.dart';

class MapPickerView extends StatefulWidget {
  final double initialLatitude;
  final double initialLongitude;

  const MapPickerView({
    Key? key,
    this.initialLatitude = 19.7024,
    this.initialLongitude = -101.1923,
  }) : super(key: key);

  @override
  State<MapPickerView> createState() => _MapPickerViewState();
}

class _MapPickerViewState extends State<MapPickerView> {
  final MapController _mapController = MapController();

  late LatLng _center;
  bool _isSatellite = false;
  bool _isMoving = false;
  bool _isResolvingAddress = false;
  bool _isLocatingGps = false;
  Timer? _debounce;

  UserLocationResult? _resolvedLocation;

  static const LatLng _moreliaCenter = LatLng(19.7024, -101.1923);

  @override
  void initState() {
    super.initState();
    _center = LatLng(widget.initialLatitude, widget.initialLongitude);
    _resolveCenterAddress();
  }

  @override
  void dispose() {
    _debounce?.cancel();
    super.dispose();
  }

  void _onPositionChanged(MapCamera camera, bool hasGesture) {
    _center = camera.center;
    if (!_isMoving) {
      setState(() => _isMoving = true);
    }
    _debounce?.cancel();
    _debounce = Timer(const Duration(milliseconds: 450), () {
      if (mounted) {
        setState(() => _isMoving = false);
        _resolveCenterAddress();
      }
    });
  }

  Future<void> _resolveCenterAddress() async {
    setState(() => _isResolvingAddress = true);
    final result = await GpsService.reverseGeocodeLocation(
      _center.latitude,
      _center.longitude,
      isRealGps: false,
      isMapPinned: true,
    );
    if (!mounted) return;
    setState(() {
      _resolvedLocation = result;
      _isResolvingAddress = false;
    });
  }

  Future<void> _goToMyGps() async {
    if (_isLocatingGps) return;
    setState(() => _isLocatingGps = true);
    final loc = await GpsService.getRealLocation();
    if (!mounted) return;
    setState(() => _isLocatingGps = false);

    if (loc.isRealGps) {
      final target = LatLng(loc.latitude, loc.longitude);
      _center = target;
      _mapController.move(target, 17.5);
      setState(() {
        _resolvedLocation = UserLocationResult(
          latitude: loc.latitude,
          longitude: loc.longitude,
          address: loc.address,
          neighborhood: loc.neighborhood,
          isRealGps: true,
          isMapPinned: true,
        );
      });
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AppColors.statusPending,
          content: Text(loc.errorMessage ?? 'No se pudo obtener tu GPS actual.'),
        ),
      );
    }
  }

  void _goToMoreliaCenter() {
    _center = _moreliaCenter;
    _mapController.move(_moreliaCenter, 15.0);
    _resolveCenterAddress();
  }

  void _confirmLocation() {
    final result = _resolvedLocation ??
        UserLocationResult(
          latitude: _center.latitude,
          longitude: _center.longitude,
          address: 'Punto exacto (${_center.latitude.toStringAsFixed(5)}, ${_center.longitude.toStringAsFixed(5)})',
          neighborhood: 'Morelia, Michoacán',
          isRealGps: false,
          isMapPinned: true,
        );
    Navigator.of(context).pop(result);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgDark,
      appBar: AppBar(
        backgroundColor: AppColors.bgCard,
        elevation: 0,
        title: const Text(
          'Marcar Punto Exacto',
          style: TextStyle(color: AppColors.textMain, fontSize: 16.5, fontWeight: FontWeight.w700),
        ),
        iconTheme: const IconThemeData(color: AppColors.textMain),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1.0),
          child: Container(color: AppColors.borderSubtle, height: 1.0),
        ),
      ),
      body: Stack(
        children: [
          // 1. MAPA INTERACTIVO
          FlutterMap(
            mapController: _mapController,
            options: MapOptions(
              initialCenter: _center,
              initialZoom: 16.5,
              minZoom: 11.0,
              maxZoom: 19.0,
              onPositionChanged: _onPositionChanged,
            ),
            children: [
              TileLayer(
                urlTemplate: _isSatellite
                    ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
                    : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
                userAgentPackageName: 'com.urbanfix.urbanfix_mobile',
                maxZoom: 19,
              ),
            ],
          ),

          // 2. PIN FIJO AL CENTRO ESTILO UBER
          IgnorePointer(
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 160),
                    curve: Curves.easeOut,
                    transform: Matrix4.translationValues(0, _isMoving ? -14.0 : 0.0, 0),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10.0, vertical: 5.0),
                          decoration: BoxDecoration(
                            color: AppColors.bgDark.withOpacity(0.92),
                            borderRadius: BorderRadius.circular(20.0),
                            border: Border.all(color: AppColors.primaryLight, width: 1.2),
                            boxShadow: [
                              BoxShadow(
                                color: Colors.black.withOpacity(0.45),
                                blurRadius: 8.0,
                              ),
                            ],
                          ),
                          child: Text(
                            _isMoving ? 'Soltar aquí' : 'Ubicación del problema',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 11.0,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                        const SizedBox(height: 2.0),
                        const Icon(
                          Icons.location_on_rounded,
                          color: AppColors.statusCritical,
                          size: 44.0,
                          shadows: [
                            Shadow(color: Colors.black54, blurRadius: 10.0, offset: Offset(0, 3)),
                          ],
                        ),
                      ],
                    ),
                  ),
                  // Punto exacto en el suelo
                  Container(
                    width: _isMoving ? 10.0 : 7.0,
                    height: _isMoving ? 5.0 : 4.0,
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.55),
                      borderRadius: BorderRadius.circular(10.0),
                    ),
                  ),
                  const SizedBox(height: 54.0), // Compensa la altura del pin para que la punta quede en el centro exacto
                ],
              ),
            ),
          ),

          // 3. BANNER SUPERIOR DE INSTRUCCIÓN
          Positioned(
            top: 14.0,
            left: 16.0,
            right: 70.0,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14.0, vertical: 10.0),
              decoration: BoxDecoration(
                color: AppColors.bgCard.withOpacity(0.94),
                borderRadius: BorderRadius.circular(12.0),
                border: Border.all(color: AppColors.borderSubtle),
                boxShadow: [
                  BoxShadow(color: Colors.black.withOpacity(0.35), blurRadius: 12.0),
                ],
              ),
              child: const Row(
                children: [
                  Icon(Icons.touch_app_rounded, color: AppColors.primaryCyan, size: 18.0),
                  SizedBox(width: 8.0),
                  Expanded(
                    child: Text(
                      'Mueve el mapa para ubicar el pin en el punto exacto de la falla',
                      style: TextStyle(color: AppColors.textMain, fontSize: 11.5, fontWeight: FontWeight.w600),
                    ),
                  ),
                ],
              ),
            ),
          ),

          // 4. BOTONES FLOTANTES DERECHOS (SATÉLITE, GPS, MORELIA)
          Positioned(
            top: 14.0,
            right: 12.0,
            child: Column(
              children: [
                _MapActionButton(
                  tooltip: _isSatellite ? 'Cambiar a mapa de calles' : 'Cambiar a vista Satélite HD',
                  icon: _isSatellite ? Icons.map_rounded : Icons.satellite_alt_rounded,
                  isActive: _isSatellite,
                  onPressed: () => setState(() => _isSatellite = !_isSatellite),
                ),
                const SizedBox(height: 10.0),
                _MapActionButton(
                  tooltip: 'Ir a mi ubicación GPS',
                  icon: Icons.my_location_rounded,
                  isLoading: _isLocatingGps,
                  onPressed: _goToMyGps,
                ),
                const SizedBox(height: 10.0),
                _MapActionButton(
                  tooltip: 'Centrar en Morelia',
                  icon: Icons.location_city_rounded,
                  onPressed: _goToMoreliaCenter,
                ),
              ],
            ),
          ),

          // 5. TARJETA INFERIOR DE CONFIRMACIÓN
          Positioned(
            left: 14.0,
            right: 14.0,
            bottom: 18.0,
            child: Container(
              padding: const EdgeInsets.all(16.0),
              decoration: BoxDecoration(
                color: AppColors.bgCard.withOpacity(0.97),
                borderRadius: BorderRadius.circular(18.0),
                border: Border.all(color: AppColors.borderGlow),
                boxShadow: [
                  BoxShadow(color: Colors.black.withOpacity(0.55), blurRadius: 20.0, offset: const Offset(0, 6)),
                ],
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.all(8.0),
                        decoration: BoxDecoration(
                          color: AppColors.statusCritical.withOpacity(0.15),
                          borderRadius: BorderRadius.circular(10.0),
                        ),
                        child: const Icon(Icons.pin_drop_rounded, color: AppColors.statusCritical, size: 20.0),
                      ),
                      const SizedBox(width: 12.0),
                      Expanded(
                        child: _isResolvingAddress || _isMoving
                            ? const Row(
                                children: [
                                  SizedBox(
                                    width: 14.0,
                                    height: 14.0,
                                    child: CircularProgressIndicator(strokeWidth: 2.0, color: AppColors.primaryLight),
                                  ),
                                  SizedBox(width: 8.0),
                                  Text(
                                    'Calculando dirección exacta...',
                                    style: TextStyle(color: AppColors.textMuted, fontSize: 12.5),
                                  ),
                                ],
                              )
                            : Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    _resolvedLocation?.address ?? 'Punto seleccionado',
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 13.5,
                                      fontWeight: FontWeight.w800,
                                    ),
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                  ),
                                  const SizedBox(height: 2.0),
                                  Text(
                                    '${_resolvedLocation?.neighborhood ?? 'Morelia'} • ${_center.latitude.toStringAsFixed(5)}, ${_center.longitude.toStringAsFixed(5)}',
                                    style: const TextStyle(color: AppColors.textDim, fontSize: 11.5),
                                  ),
                                ],
                              ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14.0),
                  SizedBox(
                    width: double.infinity,
                    height: 48.0,
                    child: ElevatedButton.icon(
                      onPressed: _isMoving ? null : _confirmLocation,
                      icon: const Icon(Icons.check_circle_rounded, color: Colors.white, size: 20.0),
                      label: const Text(
                        'CONFIRMAR UBICACIÓN EXACTA',
                        style: TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w800,
                          fontSize: 13.5,
                          letterSpacing: 0.4,
                        ),
                      ),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.primary,
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12.0)),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _MapActionButton extends StatelessWidget {
  final String tooltip;
  final IconData icon;
  final VoidCallback onPressed;
  final bool isActive;
  final bool isLoading;

  const _MapActionButton({
    required this.tooltip,
    required this.icon,
    required this.onPressed,
    this.isActive = false,
    this.isLoading = false,
  });

  @override
  Widget build(BuildContext context) {
    return Material(
      color: isActive ? AppColors.primary : AppColors.bgCard.withOpacity(0.95),
      elevation: 4,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12.0),
        side: BorderSide(color: isActive ? AppColors.primaryLight : AppColors.borderSubtle),
      ),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(12.0),
        child: Tooltip(
          message: tooltip,
          child: SizedBox(
            width: 44.0,
            height: 44.0,
            child: Center(
              child: isLoading
                  ? const SizedBox(
                      width: 18.0,
                      height: 18.0,
                      child: CircularProgressIndicator(strokeWidth: 2.0, color: Colors.white),
                    )
                  : Icon(icon, color: Colors.white, size: 20.0),
            ),
          ),
        ),
      ),
    );
  }
}
