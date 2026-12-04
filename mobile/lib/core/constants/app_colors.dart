import 'package:flutter/material.dart';

/// Sistema de diseño compartido — UrbanFix · Civic Technology (Morelia, Michoacán)
class AppColors {
  // Identidad Institucional Morelia
  static const Color petrol = Color(0xFF253B36);
  static const Color petrolDark = Color(0xFF1C2E2A);
  static const Color cantera = Color(0xFFA85E50);

  // Superficies (Marfil y Blanco limpio)
  static const Color bgCanvas = Color(0xFFF5F4F0);
  static const Color bgSurface = Color(0xFFFFFFFF);
  static const Color bgSubtle = Color(0xFFEEEDE8);

  // Aliases de compatibilidad limpia
  static const Color bgDark = bgCanvas;
  static const Color bgCard = bgSurface;
  static const Color bgCardLight = bgSubtle;
  static const Color borderSubtle = Color(0xFFE4E7E2);
  static const Color borderStrong = Color(0xFFCFD4CD);
  static const Color borderGlow = Color(0xFFE4E7E2);

  // Interacción y Acentos
  static const Color primary = petrol;
  static const Color primaryLight = Color(0xFF3979C9);
  static const Color primaryCyan = Color(0xFF3979C9);
  static const Color accentBlue = Color(0xFF3979C9);

  // Textos
  static const Color textMain = Color(0xFF202923);
  static const Color textMuted = Color(0xFF69756F);
  static const Color textDim = Color(0xFF69756F);

  // Estados Semánticos
  static const Color statusPending = Color(0xFFD99B35);
  static const Color statusReview = Color(0xFF6C5BA7);
  static const Color statusAssigned = Color(0xFF3979C9);
  static const Color statusInProgress = Color(0xFF253B36);
  static const Color statusResolved = Color(0xFF16A477);
  static const Color statusCritical = Color(0xFFD64D4D);

  // Categorías de Infraestructura (Tonos sobrios institucionales)
  static const Color catBache = Color(0xFFC96B3B);
  static const Color catLuminaria = Color(0xFFC28A24);
  static const Color catFuga = Color(0xFF2E7FA6);
  static const Color catSemaforo = Color(0xFFC94A4A);
  static const Color catBasura = Color(0xFF2A8C6A);
  static const Color catOtro = Color(0xFF6C5BA7);
}
