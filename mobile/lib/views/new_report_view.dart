import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../core/constants/app_colors.dart';
import '../core/constants/morelia_locations.dart';
import '../models/category_model.dart';
import '../models/report_model.dart';
import '../services/gps_service.dart';
import '../services/report_service.dart';
import '../widgets/duplicate_warning_dialog.dart';
import 'map_picker_view.dart';

class NewReportView extends StatefulWidget {
  final CategoryModel? initialCategory;

  const NewReportView({Key? key, this.initialCategory}) : super(key: key);

  @override
  State<NewReportView> createState() => _NewReportViewState();
}

class _NewReportViewState extends State<NewReportView> {
  final _formKey = GlobalKey<FormState>();
  final _reportService = ReportService();
  final _imagePicker = ImagePicker();

  late CategoryModel _selectedCategory;
  final _titleController = TextEditingController();
  final _descController = TextEditingController();
  final _nameController = TextEditingController(text: 'Tú (Ciudadano)');
  final _phoneController = TextEditingController(text: '443 555 0199');

  bool _isLocating = true;
  UserLocationResult? _location;
  MoreliaLocation? _selectedZonePreset;

  Uint8List? _capturedPhotoBytes;
  String? _capturedPhotoDataUri;
  bool _isPickingPhoto = false;

  String get _fallbackPhotoUrl {
    switch (_selectedCategory.slug) {
      case 'bache':
        return 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80';
      case 'fuga':
        return 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?w=800&auto=format&fit=crop&q=80';
      case 'luminaria':
        return 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=800&auto=format&fit=crop&q=80';
      case 'semaforo':
        return 'https://images.unsplash.com/photo-1572970725354-93ff912a208c?w=800&auto=format&fit=crop&q=80';
      default:
        return 'https://images.unsplash.com/photo-1611288875685-147054941d42?w=800&auto=format&fit=crop&q=80';
    }
  }

  @override
  void initState() {
    super.initState();
    _selectedCategory = widget.initialCategory ?? CategoryModel.defaults.first;
    _fetchRealGps();
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descController.dispose();
    _nameController.dispose();
    _phoneController.dispose();
    super.dispose();
  }

  Future<void> _fetchRealGps() async {
    setState(() {
      _isLocating = true;
      _selectedZonePreset = null;
    });
    final loc = await GpsService.getRealLocation();
    if (!mounted) return;
    setState(() {
      _location = loc;
      _isLocating = false;
    });
  }

  Future<void> _selectPresetZone(MoreliaLocation preset) async {
    setState(() {
      _isLocating = true;
      _selectedZonePreset = preset;
    });
    final loc = await GpsService.getPresetLocation(preset);
    if (!mounted) return;
    setState(() {
      _location = loc;
      _isLocating = false;
    });
  }

  Future<void> _openMapPicker() async {
    final result = await Navigator.push<UserLocationResult>(
      context,
      MaterialPageRoute(
        builder: (_) => MapPickerView(
          initialLatitude: _location?.latitude ?? 19.7024,
          initialLongitude: _location?.longitude ?? -101.1923,
        ),
      ),
    );
    if (result != null && mounted) {
      setState(() {
        _location = result;
        _selectedZonePreset = null;
        _isLocating = false;
      });
    }
  }

  Future<void> _capturePhoto(ImageSource source) async {
    if (_isPickingPhoto) return;
    setState(() => _isPickingPhoto = true);
    try {
      final XFile? picked = await _imagePicker.pickImage(
        source: source,
        imageQuality: 65,
        maxWidth: 1024,
      );
      if (picked != null) {
        final bytes = await picked.readAsBytes();
        final dataUri = 'data:image/jpeg;base64,${base64Encode(bytes)}';
        if (!mounted) return;
        setState(() {
          _capturedPhotoBytes = bytes;
          _capturedPhotoDataUri = dataUri;
        });
      }
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AppColors.statusCritical,
          content: Text('No se pudo abrir la cámara/galería: $e'),
        ),
      );
    } finally {
      if (mounted) setState(() => _isPickingPhoto = false);
    }
  }

  void _onCategoryChanged(CategoryModel cat) {
    setState(() {
      _selectedCategory = cat;
    });
  }

  void _submitReport() {
    if (!_formKey.currentState!.validate() || _location == null) return;

    // 1. Detección Inteligente de Duplicados en Morelia (<35m)
    final dupResult = _reportService.checkDuplicate(
      lat: _location!.latitude,
      lon: _location!.longitude,
      categoryId: _selectedCategory.id,
    );

    if (dupResult.hasDuplicate && dupResult.existingReport != null) {
      showDialog(
        context: context,
        barrierDismissible: false,
        builder: (ctx) => DuplicateWarningDialog(
          existingReport: dupResult.existingReport!,
          distanceMeters: dupResult.distanceMeters,
          onUpvoteExisting: () {
            _reportService.upvoteReport(dupResult.existingReport!.id);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                backgroundColor: AppColors.statusResolved,
                content: Text(
                  '¡Apoyo sumado con éxito al ticket ${dupResult.existingReport!.ticketNumber}! Aumentaste su prioridad.',
                ),
              ),
            );
            Navigator.of(context).pop();
          },
          onProceedAnyway: () {
            _saveNewReport();
          },
        ),
      );
    } else {
      _saveNewReport();
    }
  }

  void _saveNewReport() {
    final ticketNum = 'UF-MOR-${DateTime.now().millisecondsSinceEpoch.toString().substring(7)}';

    final newReport = ReportModel(
      id: 'rep-${DateTime.now().millisecondsSinceEpoch}',
      ticketNumber: ticketNum,
      title: _titleController.text.trim(),
      description: _descController.text.trim(),
      categoryId: _selectedCategory.id,
      status: 'pending',
      priority: _selectedCategory.slug == 'semaforo' || _selectedCategory.slug == 'fuga' ? 'critical' : 'high',
      latitude: _location!.latitude,
      longitude: _location!.longitude,
      address: _location!.address,
      neighborhood: _location!.neighborhood,
      photoUrl: _capturedPhotoDataUri ?? _fallbackPhotoUrl,
      citizenName: _nameController.text.trim(),
      citizenPhone: _phoneController.text.trim(),
      createdAt: DateTime.now(),
      history: [
        ReportHistoryItem(
          status: 'pending',
          date: DateTime.now(),
          note: _location!.isMapPinned
              ? 'Reporte ciudadano con punto exacto marcado en el mapa'
              : _location!.isRealGps
                  ? 'Reporte ciudadano ingresado con GPS real verificado'
                  : 'Reporte ciudadano ingresado desde Morelia',
        ),
      ],
    );

    _reportService.addReport(newReport);

    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.bgCard,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(20.0),
          side: const BorderSide(color: AppColors.borderSubtle),
        ),
        title: Row(
          children: const [
            Icon(Icons.check_circle_rounded, color: AppColors.statusResolved, size: 28.0),
            SizedBox(width: 10.0),
            Text('¡Reporte Enviado!', style: TextStyle(color: Colors.white, fontSize: 17.0)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Tu reporte ha sido canalizado directamente al Centro de Despacho C4 de Morelia.',
              style: TextStyle(color: AppColors.textMuted, fontSize: 13.0),
            ),
            const SizedBox(height: 14.0),
            Container(
              padding: const EdgeInsets.all(12.0),
              decoration: BoxDecoration(
                color: AppColors.bgDark,
                borderRadius: BorderRadius.circular(10.0),
                border: Border.all(color: AppColors.primary.withOpacity(0.3)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Folio Oficial:', style: TextStyle(color: AppColors.textDim, fontSize: 12.0)),
                  Text(
                    ticketNum,
                    style: const TextStyle(
                      color: AppColors.primaryLight,
                      fontWeight: FontWeight.w800,
                      fontSize: 14.0,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        actions: [
          ElevatedButton(
            onPressed: () {
              Navigator.of(ctx).pop();
              Navigator.of(context).pop();
            },
            style: ElevatedButton.styleFrom(backgroundColor: AppColors.primary),
            child: const Text('Ver Mis Reportes', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isOtro = _selectedCategory.slug == 'otro';

    return Scaffold(
      backgroundColor: AppColors.bgDark,
      appBar: AppBar(
        backgroundColor: AppColors.bgCard,
        elevation: 0,
        title: const Text(
          'Nuevo Reporte Ciudadano',
          style: TextStyle(color: AppColors.textMain, fontSize: 16.5, fontWeight: FontWeight.w700),
        ),
        iconTheme: const IconThemeData(color: AppColors.textMain),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1.0),
          child: Container(color: AppColors.borderSubtle, height: 1.0),
        ),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(18.0),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 1. FOTO DE LA FALLA (CÁMARA REAL + GALERÍA)
              const Text(
                '1. FOTOGRAFÍA DE EVIDENCIA',
                style: TextStyle(
                  color: AppColors.textDim,
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.8,
                ),
              ),
              const SizedBox(height: 10.0),
              Container(
                height: 200.0,
                width: double.infinity,
                decoration: BoxDecoration(
                  color: AppColors.bgCard,
                  borderRadius: BorderRadius.circular(16.0),
                  border: Border.all(
                    color: _capturedPhotoBytes != null
                        ? AppColors.statusResolved.withOpacity(0.6)
                        : AppColors.borderSubtle,
                  ),
                ),
                clipBehavior: Clip.antiAlias,
                child: _capturedPhotoBytes != null
                    ? Stack(
                        fit: StackFit.expand,
                        children: [
                          Image.memory(_capturedPhotoBytes!, fit: BoxFit.cover),
                          Container(
                            decoration: BoxDecoration(
                              gradient: LinearGradient(
                                begin: Alignment.topCenter,
                                end: Alignment.bottomCenter,
                                colors: [Colors.transparent, Colors.black.withOpacity(0.75)],
                              ),
                            ),
                          ),
                          Positioned(
                            top: 10.0,
                            left: 10.0,
                            child: Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10.0, vertical: 4.0),
                              decoration: BoxDecoration(
                                color: AppColors.statusResolved.withOpacity(0.9),
                                borderRadius: BorderRadius.circular(20.0),
                              ),
                              child: const Row(
                                mainAxisSize: MainAxisSize.min,
                                children: [
                                  Icon(Icons.check_circle_rounded, size: 14.0, color: Colors.white),
                                  SizedBox(width: 5.0),
                                  Text(
                                    'Foto Real Capturada',
                                    style: TextStyle(color: Colors.white, fontSize: 11.0, fontWeight: FontWeight.w700),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          Positioned(
                            bottom: 10.0,
                            left: 10.0,
                            right: 10.0,
                            child: Row(
                              mainAxisAlignment: MainAxisAlignment.end,
                              children: [
                                ElevatedButton.icon(
                                  onPressed: () => _capturePhoto(ImageSource.camera),
                                  icon: const Icon(Icons.camera_alt_rounded, size: 15.0, color: Colors.white),
                                  label: const Text('Tomar otra', style: TextStyle(color: Colors.white, fontSize: 12.0)),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.black.withOpacity(0.7),
                                    padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 6.0),
                                  ),
                                ),
                                const SizedBox(width: 8.0),
                                ElevatedButton.icon(
                                  onPressed: () => _capturePhoto(ImageSource.gallery),
                                  icon: const Icon(Icons.photo_library_rounded, size: 15.0, color: Colors.white),
                                  label: const Text('Galería', style: TextStyle(color: Colors.white, fontSize: 12.0)),
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: Colors.black.withOpacity(0.7),
                                    padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 6.0),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      )
                    : Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Container(
                            padding: const EdgeInsets.all(14.0),
                            decoration: BoxDecoration(
                              color: AppColors.primary.withOpacity(0.12),
                              shape: BoxShape.circle,
                            ),
                            child: const Icon(Icons.add_a_photo_rounded, color: AppColors.primaryLight, size: 32.0),
                          ),
                          const SizedBox(height: 10.0),
                          const Text(
                            'Toma una foto real del problema',
                            style: TextStyle(color: AppColors.textMain, fontSize: 13.5, fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 4.0),
                          const Text(
                            'Se enviará en vivo al Centro de Despacho C4',
                            style: TextStyle(color: AppColors.textDim, fontSize: 11.5),
                          ),
                          const SizedBox(height: 14.0),
                          Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              ElevatedButton.icon(
                                onPressed: _isPickingPhoto ? null : () => _capturePhoto(ImageSource.camera),
                                icon: const Icon(Icons.camera_alt_rounded, size: 17.0, color: Colors.white),
                                label: const Text('Abrir Cámara', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w700, fontSize: 12.5)),
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AppColors.primary,
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
                                ),
                              ),
                              const SizedBox(width: 10.0),
                              OutlinedButton.icon(
                                onPressed: _isPickingPhoto ? null : () => _capturePhoto(ImageSource.gallery),
                                icon: const Icon(Icons.photo_library_outlined, size: 17.0, color: AppColors.primaryLight),
                                label: const Text('Galería', style: TextStyle(color: AppColors.primaryLight, fontWeight: FontWeight.w700, fontSize: 12.5)),
                                style: OutlinedButton.styleFrom(
                                  side: const BorderSide(color: AppColors.borderGlow),
                                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
              ),
              const SizedBox(height: 22.0),

              // 2. UBICACIÓN EXACTA (GPS AUTOMÁTICO O MARCAR EN EL MAPA)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    '2. UBICACIÓN EXACTA DEL PROBLEMA',
                    style: TextStyle(
                      color: AppColors.textDim,
                      fontSize: 11.5,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.8,
                    ),
                  ),
                  if (_location != null && !_isLocating)
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 3.0),
                      decoration: BoxDecoration(
                        color: (_location!.isMapPinned
                                ? AppColors.primaryCyan
                                : _location!.isRealGps
                                    ? AppColors.statusResolved
                                    : AppColors.statusPending)
                            .withOpacity(0.15),
                        borderRadius: BorderRadius.circular(12.0),
                      ),
                      child: Text(
                        _location!.isMapPinned
                            ? 'Marcado en Mapa'
                            : _location!.isRealGps
                                ? 'GPS Real Activo'
                                : 'Ubicación Manual',
                        style: TextStyle(
                          color: _location!.isMapPinned
                              ? AppColors.primaryCyan
                              : _location!.isRealGps
                                  ? AppColors.statusResolved
                                  : AppColors.statusPending,
                          fontSize: 10.5,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                ],
              ),
              const SizedBox(height: 10.0),
              Container(
                padding: const EdgeInsets.all(14.0),
                decoration: BoxDecoration(
                  color: AppColors.bgCard,
                  borderRadius: BorderRadius.circular(14.0),
                  border: Border.all(
                    color: _location?.isMapPinned == true
                        ? AppColors.primaryCyan.withOpacity(0.5)
                        : _location?.isRealGps == true
                            ? AppColors.statusResolved.withOpacity(0.4)
                            : AppColors.borderSubtle,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          padding: const EdgeInsets.all(8.0),
                          decoration: BoxDecoration(
                            color: AppColors.primaryCyan.withOpacity(0.15),
                            borderRadius: BorderRadius.circular(10.0),
                          ),
                          child: _isLocating
                              ? const SizedBox(
                                  width: 20.0,
                                  height: 20.0,
                                  child: CircularProgressIndicator(strokeWidth: 2.2, color: AppColors.primaryCyan),
                                )
                              : Icon(
                                  _location?.isMapPinned == true
                                      ? Icons.pin_drop_rounded
                                      : Icons.my_location_rounded,
                                  color: AppColors.primaryCyan,
                                  size: 20.0,
                                ),
                        ),
                        const SizedBox(width: 12.0),
                        Expanded(
                          child: _isLocating
                              ? const Text(
                                  'Obteniendo tu ubicación GPS real...',
                                  style: TextStyle(color: AppColors.textMuted, fontSize: 12.5),
                                )
                              : Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      _location?.address ?? 'Dirección no detectada',
                                      style: const TextStyle(
                                        color: AppColors.textMain,
                                        fontWeight: FontWeight.w700,
                                        fontSize: 13.0,
                                      ),
                                    ),
                                    const SizedBox(height: 2.0),
                                    Text(
                                      '${_location?.neighborhood} • Lat: ${_location?.latitude.toStringAsFixed(5)}, Lon: ${_location?.longitude.toStringAsFixed(5)}',
                                      style: const TextStyle(color: AppColors.textDim, fontSize: 11.5),
                                    ),
                                  ],
                                ),
                        ),
                      ],
                    ),
                    if (_location?.errorMessage != null && !_isLocating) ...[
                      const SizedBox(height: 8.0),
                      Text(
                        _location!.errorMessage!,
                        style: const TextStyle(color: AppColors.statusPending, fontSize: 11.0),
                      ),
                    ],
                    const SizedBox(height: 12.0),
                    // Botones principales: Marcar en el Mapa (estilo Uber) y Usar Mi GPS
                    Row(
                      children: [
                        Expanded(
                          flex: 3,
                          child: ElevatedButton.icon(
                            onPressed: _openMapPicker,
                            icon: const Icon(Icons.map_rounded, size: 17.0, color: Colors.white),
                            label: const Text(
                              'Marcar en el Mapa',
                              style: TextStyle(color: Colors.white, fontSize: 12.0, fontWeight: FontWeight.w700),
                            ),
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.primary,
                              padding: const EdgeInsets.symmetric(vertical: 10.0),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8.0),
                        Expanded(
                          flex: 2,
                          child: OutlinedButton.icon(
                            onPressed: _isLocating ? null : _fetchRealGps,
                            icon: const Icon(Icons.gps_fixed_rounded, size: 16.0, color: AppColors.primaryLight),
                            label: const Text(
                              'Mi GPS',
                              style: TextStyle(color: AppColors.primaryLight, fontSize: 12.0, fontWeight: FontWeight.w700),
                            ),
                            style: OutlinedButton.styleFrom(
                              side: const BorderSide(color: AppColors.borderGlow),
                              padding: const EdgeInsets.symmetric(vertical: 10.0),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12.0),
                    const Divider(color: AppColors.borderSubtle, height: 1.0),
                    const SizedBox(height: 10.0),
                    // Selector de respaldo / pruebas en zonas de Morelia
                    Row(
                      children: [
                        const Text(
                          'Zonas rápidas:',
                          style: TextStyle(color: AppColors.textDim, fontSize: 11.0, fontWeight: FontWeight.w600),
                        ),
                        const SizedBox(width: 8.0),
                        Expanded(
                          child: DropdownButtonHideUnderline(
                            child: DropdownButton<MoreliaLocation>(
                              value: _selectedZonePreset,
                              hint: const Text(
                                'Elegir punto de referencia en Morelia',
                                style: TextStyle(color: AppColors.textMuted, fontSize: 11.5),
                              ),
                              dropdownColor: AppColors.bgCardLight,
                              isDense: true,
                              style: const TextStyle(color: AppColors.primaryLight, fontSize: 11.5),
                              items: MoreliaLocations.all.map((loc) {
                                return DropdownMenuItem(
                                  value: loc,
                                  child: Text(loc.name, overflow: TextOverflow.ellipsis),
                                );
                              }).toList(),
                              onChanged: (loc) {
                                if (loc != null) {
                                  _selectPresetZone(loc);
                                }
                              },
                            ),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 22.0),

              // 3. TIPO DE INFRAESTRUCTURA (INCLUYE OTRO PROBLEMA)
              const Text(
                '3. TIPO DE FALLA URBANA',
                style: TextStyle(
                  color: AppColors.textDim,
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.8,
                ),
              ),
              const SizedBox(height: 10.0),
              Wrap(
                spacing: 8.0,
                runSpacing: 8.0,
                children: CategoryModel.defaults.map((cat) {
                  final isSelected = _selectedCategory.id == cat.id;
                  return ChoiceChip(
                    label: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(cat.icon, size: 16.0, color: isSelected ? Colors.white : cat.color),
                        const SizedBox(width: 6.0),
                        Text(cat.name.split('/')[0].trim()),
                      ],
                    ),
                    selected: isSelected,
                    onSelected: (val) {
                      if (val) _onCategoryChanged(cat);
                    },
                    selectedColor: cat.color,
                    backgroundColor: AppColors.bgCard,
                    labelStyle: TextStyle(
                      color: isSelected ? Colors.white : AppColors.textMuted,
                      fontSize: 12.0,
                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                    ),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(10.0),
                      side: BorderSide(
                        color: isSelected ? cat.color : AppColors.borderSubtle,
                      ),
                    ),
                  );
                }).toList(),
              ),
              const SizedBox(height: 22.0),

              // 4. DETALLES DEL REPORTE
              const Text(
                '4. DETALLES Y DESCRIPCIÓN',
                style: TextStyle(
                  color: AppColors.textDim,
                  fontSize: 11.5,
                  fontWeight: FontWeight.w800,
                  letterSpacing: 0.8,
                ),
              ),
              const SizedBox(height: 10.0),
              TextFormField(
                controller: _titleController,
                style: const TextStyle(color: Colors.white, fontSize: 13.5),
                decoration: InputDecoration(
                  labelText: isOtro
                      ? '¿Qué problema deseas reportar? (ej. Árbol caído, alcantarilla sin tapa)'
                      : 'Título breve (ej. Bache grande en carril derecho)',
                  labelStyle: const TextStyle(color: AppColors.textDim, fontSize: 12.5),
                  filled: true,
                  fillColor: AppColors.bgCard,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12.0),
                    borderSide: const BorderSide(color: AppColors.borderSubtle),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12.0),
                    borderSide: const BorderSide(color: AppColors.borderSubtle),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty ? 'Ingresa un título' : null,
              ),
              const SizedBox(height: 12.0),
              TextFormField(
                controller: _descController,
                maxLines: 3,
                style: const TextStyle(color: Colors.white, fontSize: 13.5),
                decoration: InputDecoration(
                  labelText: isOtro
                      ? 'Describe la situación, riesgos y referencias del lugar'
                      : 'Descripción detallada para la cuadrilla municipal',
                  labelStyle: const TextStyle(color: AppColors.textDim, fontSize: 12.5),
                  filled: true,
                  fillColor: AppColors.bgCard,
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12.0),
                    borderSide: const BorderSide(color: AppColors.borderSubtle),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(12.0),
                    borderSide: const BorderSide(color: AppColors.borderSubtle),
                  ),
                ),
                validator: (val) => val == null || val.trim().isEmpty ? 'Ingresa una descripción' : null,
              ),
              const SizedBox(height: 30.0),

              // BOTÓN DE ENVÍO
              SizedBox(
                width: double.infinity,
                height: 52.0,
                child: ElevatedButton.icon(
                  onPressed: _isLocating ? null : _submitReport,
                  icon: const Icon(Icons.send_rounded, size: 20.0, color: Colors.white),
                  label: const Text(
                    'ENVIAR REPORTE AL C4 MORELIA',
                    style: TextStyle(
                      fontSize: 14.0,
                      fontWeight: FontWeight.w800,
                      letterSpacing: 0.5,
                      color: Colors.white,
                    ),
                  ),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.primary,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14.0)),
                    elevation: 3,
                  ),
                ),
              ),
              const SizedBox(height: 20.0),
            ],
          ),
        ),
      ),
    );
  }
}
