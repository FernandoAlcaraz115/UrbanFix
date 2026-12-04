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
      backgroundColor: AppColors.bgCanvas,
      appBar: AppBar(
        title: const Text('Marcar ubicación exacta'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1.0),
          child: Container(color: AppColors.borderSubtle, height: 1.0),
        ),
      ),
      body: Stack(
        children: [
          // 1. Mapa Interactivo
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

          // 2. Pin Fijo al Centro
          IgnorePointer(
            child: Center(
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  AnimatedContainer(
                    duration: const Duration(milliseconds: 160),
                    curve: Curves.easeOut,
                    transform: Matrix4.translationValues(0, _isMoving ? -12.0 : 0.0, 0),
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10.0, vertical: 4.0),
                          decoration: BoxDecoration(
                            color: AppColors.petrol,
                            borderRadius: BorderRadius.circular(999.0),
                            boxShadow: [
                              BoxShadow(color: Colors.black.withOpacity(0.22), blurRadius: 6.0),
                            ],
                          ),
                          child: Text(
                            _isMoving ? 'Soltar aquí' : 'Punto de la incidencia',
                            style: const TextStyle(color: Colors.white, fontSize: 11.0, fontWeight: FontWeight.w600),
                          ),
                        ),
                        const SizedBox(height: 2.0),
                        const Icon(
                          Icons.location_on_rounded,
                          color: AppColors.statusCritical,
                          size: 42.0,
                          shadows: [Shadow(color: Colors.black38, blurRadius: 8.0, offset: Offset(0, 2))],
                        ),
                      ],
                    ),
                  ),
                  Container(
                    width: _isMoving ? 10.0 : 7.0,
                    height: 4.0,
                    decoration: BoxDecoration(
                      color: Colors.black.withOpacity(0.4),
                      borderRadius: BorderRadius.circular(10.0),
                    ),
                  ),
                  const SizedBox(height: 52.0),
                ],
              ),
            ),
          ),

          // 3. Banner Superior de Instrucción
          Positioned(
            top: 12.0,
            left: 14.0,
            right: 68.0,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 9.0),
              decoration: BoxDecoration(
                color: AppColors.bgSurface.withOpacity(0.96),
                borderRadius: BorderRadius.circular(10.0),
                border: Border.all(color: AppColors.borderSubtle),
                boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.08), blurRadius: 8.0)],
              ),
              child: const Text(
                'Mueve el mapa para colocar el pin en el punto exacto',
                style: TextStyle(color: AppColors.textMain, fontSize: 12.0, fontWeight: FontWeight.w500),
              ),
            ),
          ),

          // 4. Botones Flotantes Derechos
          Positioned(
            top: 12.0,
            right: 12.0,
            child: Column(
              children: [
                _MapActionButton(
                  tooltip: _isSatellite ? 'Mapa de calles' : 'Vista Satélite',
                  icon: _isSatellite ? Icons.map_outlined : Icons.satellite_alt_rounded,
                  isActive: _isSatellite,
                  onPressed: () => setState(() => _isSatellite = !_isSatellite),
                ),
                const SizedBox(height: 8.0),
                _MapActionButton(
                  tooltip: 'Ir a mi GPS',
                  icon: Icons.my_location_rounded,
                  isLoading: _isLocatingGps,
                  onPressed: _goToMyGps,
                ),
                const SizedBox(height: 8.0),
                _MapActionButton(
                  tooltip: 'Centrar en Morelia',
                  icon: Icons.account_balance_outlined,
                  onPressed: _goToMoreliaCenter,
                ),
              ],
            ),
          ),

          // 5. Tarjeta Inferior de Confirmación
          Positioned(
            left: 14.0,
            right: 14.0,
            bottom: 16.0,
            child: SafeArea(
              top: false,
              child: Container(
                padding: const EdgeInsets.all(14.0),
                decoration: BoxDecoration(
                  color: AppColors.bgSurface,
                  borderRadius: BorderRadius.circular(14.0),
                  border: Border.all(color: AppColors.borderSubtle),
                  boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.12), blurRadius: 14.0, offset: const Offset(0, 4))],
                ),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 36.0,
                          height: 36.0,
                          decoration: BoxDecoration(
                            color: AppColors.bgCanvas,
                            borderRadius: BorderRadius.circular(8.0),
                            border: Border.all(color: AppColors.borderSubtle),
                          ),
                          child: const Icon(Icons.pin_drop_outlined, color: AppColors.petrol, size: 19.0),
                        ),
                        const SizedBox(width: 10.0),
                        Expanded(
                          child: _isResolvingAddress || _isMoving
                              ? const Row(
                                  children: [
                                    SizedBox(
                                      width: 14.0,
                                      height: 14.0,
                                      child: CircularProgressIndicator(strokeWidth: 2.0, color: AppColors.petrol),
                                    ),
                                    SizedBox(width: 8.0),
                                    Text('Calculando dirección...', style: TextStyle(color: AppColors.textMuted, fontSize: 12.5)),
                                  ],
                                )
                              : Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      _resolvedLocation?.address ?? 'Punto seleccionado',
                                      style: const TextStyle(color: AppColors.textMain, fontSize: 13.5, fontWeight: FontWeight.w600),
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    const SizedBox(height: 2.0),
                                    Text(
                                      '${_resolvedLocation?.neighborhood ?? 'Morelia'} · ${_center.latitude.toStringAsFixed(5)}, ${_center.longitude.toStringAsFixed(5)}',
                                      style: const TextStyle(color: AppColors.textMuted, fontSize: 11.5),
                                    ),
                                  ],
                                ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12.0),
                    SizedBox(
                      width: double.infinity,
                      height: 46.0,
                      child: ElevatedButton.icon(
                        onPressed: _isMoving ? null : _confirmLocation,
                        icon: const Icon(Icons.check_rounded, size: 18.0),
                        label: const Text('Confirmar ubicación exacta'),
                      ),
                    ),
                  ],
                ),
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
      color: isActive ? AppColors.petrol : AppColors.bgSurface,
      elevation: 2,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(10.0),
        side: BorderSide(color: isActive ? AppColors.petrol : AppColors.borderSubtle),
      ),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(10.0),
        child: Tooltip(
          message: tooltip,
          child: SizedBox(
            width: 42.0,
            height: 42.0,
            child: Center(
              child: isLoading
                  ? const SizedBox(
                      width: 16.0,
                      height: 16.0,
                      child: CircularProgressIndicator(strokeWidth: 2.0, color: AppColors.petrol),
                    )
                  : Icon(icon, color: isActive ? Colors.white : AppColors.textMain, size: 19.0),
            ),
          ),
        ),
      ),
    );
  }
}
