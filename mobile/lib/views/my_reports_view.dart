import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../core/constants/app_colors.dart';
import '../models/report_model.dart';
import '../services/report_service.dart';
import '../widgets/status_badge.dart';
import '../widgets/report_image.dart';
import 'report_detail_view.dart';
import 'new_report_view.dart';

class MyReportsView extends StatefulWidget {
  const MyReportsView({Key? key}) : super(key: key);

  @override
  State<MyReportsView> createState() => _MyReportsViewState();
}

class _MyReportsViewState extends State<MyReportsView> {
  final _reportService = ReportService();
  String _filter = 'all'; // 'all' | 'active' | 'resolved'

  @override
  void initState() {
    super.initState();
    _reportService.addListener(_onUpdate);
  }

  @override
  void dispose() {
    _reportService.removeListener(_onUpdate);
    super.dispose();
  }

  void _onUpdate() {
    if (mounted) setState(() {});
  }

  List<ReportModel> get _filteredList {
    final mine = _reportService.myReports;
    if (_filter == 'active') return mine.where((r) => r.status != 'resolved').toList();
    if (_filter == 'resolved') return mine.where((r) => r.status == 'resolved').toList();
    return mine;
  }

  @override
  Widget build(BuildContext context) {
    final reports = _filteredList;
    final dateFmt = DateFormat('dd/MM/yyyy');

    return Scaffold(
      backgroundColor: AppColors.bgCanvas,
      appBar: AppBar(
        title: const Text('Mis reportes'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1.0),
          child: Container(color: AppColors.borderSubtle, height: 1.0),
        ),
        actions: [
          TextButton.icon(
            onPressed: () {
              Navigator.push(context, MaterialPageRoute(builder: (_) => const NewReportView()));
            },
            icon: const Icon(Icons.add_rounded, size: 18.0, color: AppColors.petrol),
            label: const Text('Nuevo', style: TextStyle(color: AppColors.petrol, fontWeight: FontWeight.w600)),
          ),
        ],
      ),
      body: Column(
        children: [
          // Filter Tabs
          Container(
            color: AppColors.bgSurface,
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 10.0),
            child: Row(
              children: [
                _buildFilterChip('all', 'Todos (${_reportService.myReports.length})'),
                const SizedBox(width: 8.0),
                _buildFilterChip('active', 'En proceso (${_reportService.myReports.where((r) => r.status != 'resolved').length})'),
                const SizedBox(width: 8.0),
                _buildFilterChip('resolved', 'Resueltos (${_reportService.myReports.where((r) => r.status == 'resolved').length})'),
              ],
            ),
          ),
          const Divider(height: 1.0, color: AppColors.borderSubtle),

          // Reports List
          Expanded(
            child: reports.isEmpty
                ? Center(
                    child: Padding(
                      padding: const EdgeInsets.all(32.0),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          const Icon(Icons.inbox_outlined, size: 42.0, color: AppColors.textMuted),
                          const SizedBox(height: 12.0),
                          const Text(
                            'No hay reportes en esta vista',
                            style: TextStyle(color: AppColors.textMain, fontSize: 15.0, fontWeight: FontWeight.w600),
                          ),
                          const SizedBox(height: 6.0),
                          const Text(
                            'Crea un reporte ciudadano para dar seguimiento a fallas en Morelia.',
                            textAlign: TextAlign.center,
                            style: TextStyle(color: AppColors.textMuted, fontSize: 13.0),
                          ),
                        ],
                      ),
                    ),
                  )
                : ListView.separated(
                    padding: const EdgeInsets.all(16.0),
                    itemCount: reports.length,
                    separatorBuilder: (_, __) => const SizedBox(height: 10.0),
                    itemBuilder: (context, index) {
                      final report = reports[index];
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
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              ClipRRect(
                                borderRadius: BorderRadius.circular(8.0),
                                child: SizedBox(
                                  width: 72.0,
                                  height: 72.0,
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
                                            fontWeight: FontWeight.w700,
                                            fontSize: 12.0,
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
                                      maxLines: 2,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                    const SizedBox(height: 5.0),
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
                                    const SizedBox(height: 3.0),
                                    Text(
                                      'Registrado el ${dateFmt.format(report.createdAt)}',
                                      style: const TextStyle(color: AppColors.textMuted, fontSize: 11.0),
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
          ),
        ],
      ),
    );
  }

  Widget _buildFilterChip(String id, String label) {
    final active = _filter == id;
    return GestureDetector(
      onTap: () => setState(() => _filter = id),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 6.0),
        decoration: BoxDecoration(
          color: active ? AppColors.petrol : AppColors.bgCanvas,
          borderRadius: BorderRadius.circular(999.0),
          border: Border.all(color: active ? AppColors.petrol : AppColors.borderSubtle),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: active ? Colors.white : AppColors.textMuted,
            fontSize: 12.0,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),
    );
  }
}
