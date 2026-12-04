import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../core/constants/app_colors.dart';
import '../models/report_model.dart';
import '../services/report_service.dart';
import '../widgets/status_badge.dart';
import '../widgets/report_image.dart';

class ReportDetailView extends StatefulWidget {
  final ReportModel report;

  const ReportDetailView({Key? key, required this.report}) : super(key: key);

  @override
  State<ReportDetailView> createState() => _ReportDetailViewState();
}

class _ReportDetailViewState extends State<ReportDetailView> {
  final _reportService = ReportService();

  static const _steps = [
    ('pending', 'Recibido'),
    ('in_review', 'Validado'),
    ('assigned', 'Asignado'),
    ('in_progress', 'En atención'),
    ('resolved', 'Resuelto'),
  ];

  int _currentStepIndex(String status) {
    final idx = _steps.indexWhere((s) => s.$1 == status);
    return idx == -1 ? 0 : idx;
  }

  @override
  Widget build(BuildContext context) {
    final report = widget.report;
    final category = _reportService.getCategory(report.categoryId);
    final dateFmt = DateFormat('dd/MM/yyyy HH:mm');
    final activeStep = _currentStepIndex(report.status);

    return Scaffold(
      backgroundColor: AppColors.bgCanvas,
      appBar: AppBar(
        title: Text(report.ticketNumber),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(1.0),
          child: Container(color: AppColors.borderSubtle, height: 1.0),
        ),
        actions: [
          Padding(
            padding: const EdgeInsets.only(right: 14.0),
            child: Center(child: StatusBadge(status: report.status)),
          ),
        ],
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(18.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // 1. Encabezado y Título
              Row(
                children: [
                  Container(
                    width: 8.0,
                    height: 8.0,
                    decoration: BoxDecoration(color: category.color, shape: BoxShape.circle),
                  ),
                  const SizedBox(width: 7.0),
                  Text(
                    category.name,
                    style: const TextStyle(color: AppColors.textMuted, fontSize: 12.5, fontWeight: FontWeight.w600),
                  ),
                ],
              ),
              const SizedBox(height: 6.0),
              Text(
                report.title,
                style: const TextStyle(
                  color: AppColors.textMain,
                  fontSize: 18.0,
                  fontWeight: FontWeight.w700,
                  height: 1.25,
                ),
              ),
              const SizedBox(height: 14.0),

              // 2. Barra de Seguimiento de 5 Etapas
              Container(
                padding: const EdgeInsets.all(14.0),
                decoration: BoxDecoration(
                  color: AppColors.bgSurface,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Avance del reporte',
                      style: TextStyle(color: AppColors.textMain, fontSize: 13.0, fontWeight: FontWeight.w700),
                    ),
                    const SizedBox(height: 12.0),
                    Row(
                      children: List.generate(_steps.length, (i) {
                        final isDone = i <= activeStep;
                        return Expanded(
                          child: Column(
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Container(
                                      height: 2.5,
                                      color: i == 0
                                          ? Colors.transparent
                                          : (i <= activeStep ? AppColors.petrol : AppColors.borderSubtle),
                                    ),
                                  ),
                                  Container(
                                    width: 18.0,
                                    height: 18.0,
                                    decoration: BoxDecoration(
                                      color: isDone ? AppColors.petrol : AppColors.bgSurface,
                                      shape: BoxShape.circle,
                                      border: Border.all(
                                        color: isDone ? AppColors.petrol : AppColors.borderStrong,
                                        width: 1.5,
                                      ),
                                    ),
                                    child: isDone
                                        ? const Icon(Icons.check_rounded, size: 11.0, color: Colors.white)
                                        : null,
                                  ),
                                  Expanded(
                                    child: Container(
                                      height: 2.5,
                                      color: i == _steps.length - 1
                                          ? Colors.transparent
                                          : (i < activeStep ? AppColors.petrol : AppColors.borderSubtle),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 6.0),
                              Text(
                                _steps[i].$2,
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                  fontSize: 10.0,
                                  fontWeight: isDone ? FontWeight.w700 : FontWeight.w500,
                                  color: isDone ? AppColors.petrol : AppColors.textMuted,
                                ),
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                              ),
                            ],
                          ),
                        );
                      }),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14.0),

              // 3. Evidencia Fotográfica
              Container(
                decoration: BoxDecoration(
                  color: AppColors.bgSurface,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                clipBehavior: Clip.antiAlias,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    SizedBox(
                      height: 200.0,
                      width: double.infinity,
                      child: ReportImage(imageUrl: report.photoUrl, fit: BoxFit.cover),
                    ),
                    Padding(
                      padding: const EdgeInsets.all(12.0),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            report.description,
                            style: const TextStyle(color: AppColors.textMain, fontSize: 13.5, height: 1.45),
                          ),
                          const SizedBox(height: 10.0),
                          Row(
                            children: [
                              const Icon(Icons.location_on_outlined, size: 16.0, color: AppColors.petrol),
                              const SizedBox(width: 6.0),
                              Expanded(
                                child: Text(
                                  '${report.address}, ${report.neighborhood}',
                                  style: const TextStyle(color: AppColors.textMuted, fontSize: 12.5),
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

              if (report.resolutionPhotoUrl != null) ...[
                const SizedBox(height: 14.0),
                Container(
                  decoration: BoxDecoration(
                    color: AppColors.bgSurface,
                    borderRadius: BorderRadius.circular(12.0),
                    border: Border.all(color: AppColors.statusResolved.withOpacity(0.4)),
                  ),
                  clipBehavior: Clip.antiAlias,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      SizedBox(
                        height: 170.0,
                        width: double.infinity,
                        child: ReportImage(imageUrl: report.resolutionPhotoUrl!, fit: BoxFit.cover),
                      ),
                      Padding(
                        padding: const EdgeInsets.all(12.0),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Evidencia de resolución',
                              style: TextStyle(color: AppColors.statusResolved, fontSize: 12.5, fontWeight: FontWeight.w700),
                            ),
                            if (report.resolutionNotes != null) ...[
                              const SizedBox(height: 4.0),
                              Text(
                                report.resolutionNotes!,
                                style: const TextStyle(color: AppColors.textMain, fontSize: 13.0),
                              ),
                            ],
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ],
              const SizedBox(height: 14.0),

              // 4. Apoyo Ciudadano (+1)
              SizedBox(
                width: double.infinity,
                child: OutlinedButton.icon(
                  onPressed: () {
                    setState(() {
                      _reportService.upvoteReport(report.id);
                    });
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        backgroundColor: AppColors.petrol,
                        content: Text('Apoyo ciudadano (+1) registrado.'),
                      ),
                    );
                  },
                  icon: const Icon(Icons.thumb_up_alt_outlined, size: 17.0),
                  label: Text('Apoyar este reporte (${report.upvotesCount} apoyos)'),
                ),
              ),
              const SizedBox(height: 18.0),

              // 5. Historial de Actualizaciones
              const Text(
                'Historial de seguimiento',
                style: TextStyle(color: AppColors.textMain, fontSize: 14.0, fontWeight: FontWeight.w700),
              ),
              const SizedBox(height: 10.0),
              Container(
                padding: const EdgeInsets.all(14.0),
                decoration: BoxDecoration(
                  color: AppColors.bgSurface,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: AppColors.borderSubtle),
                ),
                child: Column(
                  children: report.history.map((h) {
                    return Padding(
                      padding: const EdgeInsets.only(bottom: 12.0),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Container(
                            margin: const EdgeInsets.only(top: 4.0),
                            width: 8.0,
                            height: 8.0,
                            decoration: const BoxDecoration(
                              color: AppColors.petrol,
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 10.0),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  h.note,
                                  style: const TextStyle(color: AppColors.textMain, fontSize: 13.0, fontWeight: FontWeight.w500),
                                ),
                                const SizedBox(height: 2.0),
                                Text(
                                  dateFmt.format(h.date),
                                  style: const TextStyle(color: AppColors.textMuted, fontSize: 11.5),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                    );
                  }).toList(),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
