import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';
import '../models/category_model.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../services/report_service.dart';
import '../widgets/status_badge.dart';
import '../widgets/report_image.dart';
import 'new_report_view.dart';
import 'my_reports_view.dart';
import 'report_detail_view.dart';

class HomeView extends StatefulWidget {
  const HomeView({Key? key}) : super(key: key);

  @override
  State<HomeView> createState() => _HomeViewState();
}

class _HomeViewState extends State<HomeView> {
  int _currentIndex = 0;
  final _reportService = ReportService();

  @override
  void initState() {
    super.initState();
    _reportService.addListener(_onReportsChanged);
  }

  @override
  void dispose() {
    _reportService.removeListener(_onReportsChanged);
    super.dispose();
  }

  void _onReportsChanged() {
    if (mounted) setState(() {});
  }

  void _showServerConfigDialog() {
    final user = AuthService().currentUser;
    final controller = TextEditingController(text: ApiService().currentHost);
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.bgSurface,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(14.0),
          side: const BorderSide(color: AppColors.borderSubtle),
        ),
        title: const Row(
          children: [
            Icon(Icons.person_outline_rounded, color: AppColors.petrol, size: 20.0),
            SizedBox(width: 8.0),
            Text(
              'Perfil y conexión',
              style: TextStyle(color: AppColors.textMain, fontSize: 16.0, fontWeight: FontWeight.w700),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (user != null) ...[
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(10.0),
                decoration: BoxDecoration(
                  color: AppColors.bgCanvas,
                  borderRadius: BorderRadius.circular(8.0),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(user.fullName, style: const TextStyle(color: AppColors.textMain, fontWeight: FontWeight.w700, fontSize: 13.5)),
                    Text(user.email, style: const TextStyle(color: AppColors.textMuted, fontSize: 12.0)),
                    if (user.phone.isNotEmpty)
                      Text(user.phone, style: const TextStyle(color: AppColors.textMuted, fontSize: 12.0)),
                  ],
                ),
              ),
              const SizedBox(height: 14.0),
            ],
            const Text(
              'IP y puerto del servidor local (misma red Wi-Fi):',
              style: TextStyle(color: AppColors.textMuted, fontSize: 12.0),
            ),
            const SizedBox(height: 8.0),
            TextField(
              controller: controller,
              style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
              decoration: const InputDecoration(hintText: 'Ej: 192.168.1.95:3001'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () async {
              Navigator.pop(ctx);
              await AuthService().logout();
            },
            child: const Text('Cerrar sesión', style: TextStyle(color: AppColors.statusCritical, fontWeight: FontWeight.w600)),
          ),
          ElevatedButton(
            onPressed: () async {
              await ApiService().setServerHost(controller.text);
              if (!ctx.mounted) return;
              Navigator.pop(ctx);
              final ok = await _reportService.syncWithServer();
              if (!mounted) return;
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  content: Text(
                    ok
                        ? 'Conectado a ${ApiService().currentHost}'
                        : 'Sin respuesta en ${ApiService().currentHost}',
                  ),
                  backgroundColor: ok ? AppColors.statusResolved : AppColors.statusCritical,
                ),
              );
            },
            child: const Text('Conectar'),
          ),
        ],
      ),
    );
  }

  void _openNewReport([CategoryModel? category]) {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => NewReportView(initialCategory: category)),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgCanvas,
      body: _currentIndex == 0 ? _buildHomeContent() : const MyReportsView(),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          color: AppColors.bgSurface,
          border: Border(top: BorderSide(color: AppColors.borderSubtle)),
        ),
        child: SafeArea(
          top: false,
          child: BottomNavigationBar(
            currentIndex: _currentIndex,
            onTap: (index) => setState(() => _currentIndex = index),
            backgroundColor: AppColors.bgSurface,
            elevation: 0,
            selectedItemColor: AppColors.petrol,
            unselectedItemColor: AppColors.textMuted,
            selectedLabelStyle: const TextStyle(fontSize: 12.0, fontWeight: FontWeight.w600),
            unselectedLabelStyle: const TextStyle(fontSize: 12.0, fontWeight: FontWeight.w500),
            items: const [
              BottomNavigationBarItem(
                icon: Icon(Icons.home_outlined),
                activeIcon: Icon(Icons.home_rounded),
                label: 'Inicio',
              ),
              BottomNavigationBarItem(
                icon: Icon(Icons.assignment_outlined),
                activeIcon: Icon(Icons.assignment_rounded),
                label: 'Mis reportes',
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildHomeContent() {
    final recentReports = _reportService.reports.take(4).toList();

    return SafeArea(
      child: SingleChildScrollView(
        padding: const EdgeInsets.fromLTRB(18.0, 14.0, 18.0, 24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // 1. Encabezado Institucional
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Container(
                      width: 38.0,
                      height: 38.0,
                      decoration: BoxDecoration(
                        color: AppColors.petrol,
                        borderRadius: BorderRadius.circular(10.0),
                      ),
                      child: const Icon(Icons.account_balance_rounded, color: Colors.white, size: 20.0),
                    ),
                    const SizedBox(width: 11.0),
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Text(
                              'UrbanFix',
                              style: TextStyle(
                                color: AppColors.textMain,
                                fontSize: 16.5,
                                fontWeight: FontWeight.w700,
                                letterSpacing: -0.3,
                              ),
                            ),
                            Text(
                              ' · Civic Technology',
                              style: TextStyle(
                                color: AppColors.cantera,
                                fontSize: 12.0,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                        Text(
                          'Ayuntamiento de Morelia, Mich.',
                          style: TextStyle(
                            color: AppColors.textMuted,
                            fontSize: 11.5,
                            fontWeight: FontWeight.w500,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),

                // Perfil / Configuración de conexión
                IconButton(
                  onPressed: _showServerConfigDialog,
                  tooltip: 'Perfil y conexión del servidor',
                  icon: Container(
                    width: 36.0,
                    height: 36.0,
                    decoration: BoxDecoration(
                      color: AppColors.bgSurface,
                      shape: BoxShape.circle,
                      border: Border.all(color: AppColors.borderSubtle),
                    ),
                    child: const Icon(Icons.person_outline_rounded, color: AppColors.petrol, size: 19.0),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 18.0),

            // 2. Tarjeta de Acción Principal (Sobria y Funcional)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(18.0),
              decoration: BoxDecoration(
                color: AppColors.bgSurface,
                borderRadius: BorderRadius.circular(14.0),
                border: Border.all(color: AppColors.borderSubtle),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    'Atención Ciudadana de Morelia',
                    style: TextStyle(
                      color: AppColors.cantera,
                      fontSize: 11.5,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                  const SizedBox(height: 4.0),
                  const Text(
                    'Reporta una incidencia urbana',
                    style: TextStyle(
                      color: AppColors.textMain,
                      fontSize: 18.0,
                      fontWeight: FontWeight.w700,
                      letterSpacing: -0.3,
                    ),
                  ),
                  const SizedBox(height: 6.0),
                  const Text(
                    'Adjunta una fotografía, confirma la ubicación en el mapa y da seguimiento puntual a tu folio.',
                    style: TextStyle(
                      color: AppColors.textMuted,
                      fontSize: 13.0,
                      height: 1.4,
                    ),
                  ),
                  const SizedBox(height: 14.0),
                  Row(
                    children: [
                      Expanded(
                        child: ElevatedButton.icon(
                          onPressed: () => _openNewReport(),
                          icon: const Icon(Icons.add_a_photo_outlined, size: 18.0),
                          label: const Text('Nuevo reporte'),
                        ),
                      ),
                      const SizedBox(width: 10.0),
                      OutlinedButton(
                        onPressed: () => setState(() => _currentIndex = 1),
                        child: const Text('Mis folios'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 22.0),

            // 3. Categorías de Incidencias
            const Text(
              'Categorías de infraestructura',
              style: TextStyle(
                color: AppColors.textMain,
                fontSize: 14.5,
                fontWeight: FontWeight.w700,
              ),
            ),
            const SizedBox(height: 10.0),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                crossAxisSpacing: 10.0,
                mainAxisSpacing: 10.0,
                childAspectRatio: 2.55,
              ),
              itemCount: CategoryModel.defaults.length,
              itemBuilder: (context, index) {
                final cat = CategoryModel.defaults[index];
                return InkWell(
                  onTap: () => _openNewReport(cat),
                  borderRadius: BorderRadius.circular(10.0),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 10.0),
                    decoration: BoxDecoration(
                      color: AppColors.bgSurface,
                      borderRadius: BorderRadius.circular(10.0),
                      border: Border.all(color: AppColors.borderSubtle),
                    ),
                    child: Row(
                      children: [
                        Container(
                          width: 32.0,
                          height: 32.0,
                          decoration: BoxDecoration(
                            color: cat.color.withOpacity(0.12),
                            borderRadius: BorderRadius.circular(8.0),
                          ),
                          child: Icon(cat.icon, color: cat.color, size: 17.0),
                        ),
                        const SizedBox(width: 9.0),
                        Expanded(
                          child: Text(
                            cat.name.split('/')[0].trim(),
                            style: const TextStyle(
                              color: AppColors.textMain,
                              fontSize: 12.5,
                              fontWeight: FontWeight.w600,
                            ),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
            const SizedBox(height: 22.0),

            // 4. Reportes Recientes en Morelia
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text(
                  'Reportes recientes en Morelia',
                  style: TextStyle(
                    color: AppColors.textMain,
                    fontSize: 14.5,
                    fontWeight: FontWeight.w700,
                  ),
                ),
                TextButton(
                  onPressed: () => setState(() => _currentIndex = 1),
                  child: const Text(
                    'Ver todos',
                    style: TextStyle(color: AppColors.accentBlue, fontSize: 12.5, fontWeight: FontWeight.w600),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6.0),

            if (recentReports.isEmpty)
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20.0),
                decoration: BoxDecoration(
                  color: AppColors.bgSurface,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                child: const Column(
                  children: [
                    Icon(Icons.inbox_outlined, color: AppColors.textMuted, size: 28.0),
                    SizedBox(height: 8.0),
                    Text(
                      'Aún no hay reportes registrados',
                      style: TextStyle(color: AppColors.textMain, fontSize: 13.5, fontWeight: FontWeight.w600),
                    ),
                    SizedBox(height: 3.0),
                    Text(
                      'Sé el primero en reportar una incidencia en Morelia.',
                      style: TextStyle(color: AppColors.textMuted, fontSize: 12.0),
                    ),
                  ],
                ),
              )
            else
              ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: recentReports.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10.0),
              itemBuilder: (context, index) {
                final report = recentReports[index];
                final category = _reportService.getCategory(report.categoryId);

                return InkWell(
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => ReportDetailView(report: report)),
                    );
                  },
                  borderRadius: BorderRadius.circular(12.0),
                  child: Container(
                    padding: const EdgeInsets.all(12.0),
                    decoration: BoxDecoration(
                      color: AppColors.bgSurface,
                      borderRadius: BorderRadius.circular(12.0),
                      border: Border.all(color: AppColors.borderSubtle),
                    ),
                    child: Row(
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(8.0),
                          child: SizedBox(
                            width: 64.0,
                            height: 64.0,
                            child: ReportImage(imageUrl: report.photoUrl, fit: BoxFit.cover),
                          ),
                        ),
                        const SizedBox(width: 12.0),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    report.ticketNumber,
                                    style: const TextStyle(
                                      color: AppColors.petrol,
                                      fontSize: 11.5,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  StatusBadge(status: report.status),
                                ],
                              ),
                              const SizedBox(height: 4.0),
                              Text(
                                report.title,
                                style: const TextStyle(
                                  color: AppColors.textMain,
                                  fontSize: 13.5,
                                  fontWeight: FontWeight.w600,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                              const SizedBox(height: 3.0),
                              Row(
                                children: [
                                  Container(
                                    width: 6.0,
                                    height: 6.0,
                                    decoration: BoxDecoration(color: category.color, shape: BoxShape.circle),
                                  ),
                                  const SizedBox(width: 5.0),
                                  Expanded(
                                    child: Text(
                                      '${category.name.split('/')[0].trim()} · ${report.neighborhood}',
                                      style: const TextStyle(color: AppColors.textMuted, fontSize: 11.5),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
