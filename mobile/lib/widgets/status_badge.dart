import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';

class StatusBadge extends StatelessWidget {
  final String status;

  const StatusBadge({Key? key, required this.status}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    final config = _getStatusConfig(status);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 9.0, vertical: 3.0),
      decoration: BoxDecoration(
        color: config.bg,
        borderRadius: BorderRadius.circular(999.0),
        border: Border.all(color: config.border, width: 1.0),
      ),
      child: Text(
        config.label,
        style: TextStyle(
          color: config.text,
          fontSize: 11.0,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.1,
        ),
      ),
    );
  }

  _StatusStyle _getStatusConfig(String status) {
    switch (status) {
      case 'pending':
        return _StatusStyle(
          label: 'Recibido',
          bg: AppColors.statusPending.withOpacity(0.14),
          border: AppColors.statusPending.withOpacity(0.32),
          text: const Color(0xFF9A6B16),
        );
      case 'in_review':
        return _StatusStyle(
          label: 'Validado',
          bg: AppColors.statusReview.withOpacity(0.12),
          border: AppColors.statusReview.withOpacity(0.28),
          text: const Color(0xFF5C4B94),
        );
      case 'assigned':
        return _StatusStyle(
          label: 'Asignado',
          bg: AppColors.statusAssigned.withOpacity(0.12),
          border: AppColors.statusAssigned.withOpacity(0.28),
          text: const Color(0xFF265EA3),
        );
      case 'in_progress':
        return _StatusStyle(
          label: 'En atención',
          bg: AppColors.petrol.withOpacity(0.10),
          border: AppColors.petrol.withOpacity(0.25),
          text: AppColors.petrol,
        );
      case 'resolved':
        return _StatusStyle(
          label: 'Resuelto',
          bg: AppColors.statusResolved.withOpacity(0.12),
          border: AppColors.statusResolved.withOpacity(0.28),
          text: const Color(0xFF0E7A58),
        );
      default:
        return _StatusStyle(
          label: status,
          bg: AppColors.bgSubtle,
          border: AppColors.borderSubtle,
          text: AppColors.textMuted,
        );
    }
  }
}

class _StatusStyle {
  final String label;
  final Color bg;
  final Color border;
  final Color text;

  _StatusStyle({
    required this.label,
    required this.bg,
    required this.border,
    required this.text,
  });
}
