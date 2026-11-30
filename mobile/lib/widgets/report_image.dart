import 'dart:convert';
import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';

/// Renderiza imágenes tanto desde URL HTTP como desde Base64 Data URI (fotos reales de cámara)
class ReportImage extends StatelessWidget {
  final String imageUrl;
  final double? width;
  final double? height;
  final BoxFit fit;

  const ReportImage({
    Key? key,
    required this.imageUrl,
    this.width,
    this.height,
    this.fit = BoxFit.cover,
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    if (imageUrl.startsWith('data:image')) {
      try {
        final commaIdx = imageUrl.indexOf(',');
        if (commaIdx != -1) {
          final bytes = base64Decode(imageUrl.substring(commaIdx + 1));
          return Image.memory(
            bytes,
            width: width,
            height: height,
            fit: fit,
            errorBuilder: (_, __, ___) => _fallback(),
          );
        }
      } catch (_) {
        return _fallback();
      }
    }

    if (imageUrl.isEmpty) return _fallback();

    return Image.network(
      imageUrl,
      width: width,
      height: height,
      fit: fit,
      errorBuilder: (_, __, ___) => _fallback(),
    );
  }

  Widget _fallback() {
    return Container(
      width: width,
      height: height,
      color: AppColors.bgCardLight,
      child: const Center(
        child: Icon(Icons.image_not_supported_outlined, color: AppColors.textDim, size: 28.0),
      ),
    );
  }
}
