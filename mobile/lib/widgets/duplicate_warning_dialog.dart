import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';
import '../models/report_model.dart';
import 'status_badge.dart';

class DuplicateWarningDialog extends StatelessWidget {
  final ReportModel existingReport;
  final double distanceMeters;
  final VoidCallback onUpvoteExisting;
  final VoidCallback onProceedAnyway;

  const DuplicateWarningDialog({
    Key? key,
    required this.existingReport,
    required this.distanceMeters,
    required this.onUpvoteExisting,
    required this.onProceedAnyway,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return Dialog(
      backgroundColor: AppColors.bgSurface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(14.0),
        side: const BorderSide(color: AppColors.borderSubtle),
      ),
      child: Padding(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Container(
                  padding: const EdgeInsets.all(8.0),
                  decoration: BoxDecoration(
                    color: AppColors.statusPending.withOpacity(0.14),
                    borderRadius: BorderRadius.circular(8.0),
                  ),
                  child: const Icon(Icons.info_outline_rounded, color: Color(0xFF9A6B16), size: 20.0),
                ),
                const SizedBox(width: 10.0),
                const Expanded(
                  child: Text(
                    'Reporte cercano detectado',
                    style: TextStyle(
                      color: AppColors.textMain,
                      fontSize: 16.0,
                      fontWeight: FontWeight.w700,
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12.0),
            Text(
              'Ya existe una incidencia registrada a ${distanceMeters.round()} metros de esta ubicación. Puedes sumar tu apoyo (+1) para aumentar su prioridad.',
              style: const TextStyle(color: AppColors.textMuted, fontSize: 13.0, height: 1.45),
            ),
            const SizedBox(height: 14.0),
            Container(
              padding: const EdgeInsets.all(12.0),
              decoration: BoxDecoration(
                color: AppColors.bgCanvas,
                borderRadius: BorderRadius.circular(10.0),
                border: Border.all(color: AppColors.borderSubtle),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        existingReport.ticketNumber,
                        style: const TextStyle(
                          color: AppColors.petrol,
                          fontWeight: FontWeight.w700,
                          fontSize: 12.5,
                        ),
                      ),
                      StatusBadge(status: existingReport.status),
                    ],
                  ),
                  const SizedBox(height: 6.0),
                  Text(
                    existingReport.title,
                    style: const TextStyle(
                      color: AppColors.textMain,
                      fontWeight: FontWeight.w600,
                      fontSize: 13.5,
                    ),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 4.0),
                  Text(
                    '${existingReport.address} · ${existingReport.upvotesCount} apoyos',
                    style: const TextStyle(color: AppColors.textMuted, fontSize: 11.5),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
            const SizedBox(height: 18.0),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.of(context).pop();
                  onUpvoteExisting();
                },
                icon: const Icon(Icons.thumb_up_alt_outlined, size: 17.0),
                label: const Text('Sumar apoyo (+1) a este reporte'),
              ),
            ),
            const SizedBox(height: 8.0),
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: () {
                  Navigator.of(context).pop();
                  onProceedAnyway();
                },
                child: const Text('Es un problema distinto, crear nuevo'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
