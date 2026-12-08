import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'core/constants/app_colors.dart';
import 'services/api_service.dart';
import 'services/auth_service.dart';
import 'services/report_service.dart';
import 'views/home_view.dart';
import 'views/login_view.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.dark,
      systemNavigationBarColor: AppColors.bgSurface,
      systemNavigationBarIconBrightness: Brightness.dark,
    ),
  );

  // Restaurar IP del servidor y sesión ciudadana persistida
  await ApiService().init();
  await AuthService().init();
  ReportService().syncWithServer();

  runApp(const UrbanFixApp());
}

class UrbanFixApp extends StatelessWidget {
  const UrbanFixApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'UrbanFix · Civic Technology',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        brightness: Brightness.light,
        scaffoldBackgroundColor: AppColors.bgCanvas,
        primaryColor: AppColors.petrol,
        colorScheme: const ColorScheme.light(
          primary: AppColors.petrol,
          secondary: AppColors.cantera,
          surface: AppColors.bgSurface,
          error: AppColors.statusCritical,
          onPrimary: Colors.white,
          onSecondary: Colors.white,
          onSurface: AppColors.textMain,
        ),
        appBarTheme: const AppBarTheme(
          backgroundColor: AppColors.bgSurface,
          foregroundColor: AppColors.textMain,
          elevation: 0,
          scrolledUnderElevation: 0.5,
          centerTitle: false,
          iconTheme: IconThemeData(color: AppColors.textMain),
          titleTextStyle: TextStyle(
            color: AppColors.textMain,
            fontSize: 16.5,
            fontWeight: FontWeight.w600,
            letterSpacing: -0.2,
          ),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: AppColors.petrol,
            foregroundColor: Colors.white,
            elevation: 0,
            padding: const EdgeInsets.symmetric(horizontal: 18.0, vertical: 13.0),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
            textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 14.0),
          ),
        ),
        outlinedButtonTheme: OutlinedButtonThemeData(
          style: OutlinedButton.styleFrom(
            foregroundColor: AppColors.textMain,
            side: const BorderSide(color: AppColors.borderSubtle),
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10.0)),
            textStyle: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13.5),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: AppColors.bgSurface,
          contentPadding: const EdgeInsets.symmetric(horizontal: 14.0, vertical: 13.0),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10.0),
            borderSide: const BorderSide(color: AppColors.borderSubtle),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10.0),
            borderSide: const BorderSide(color: AppColors.borderSubtle),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(10.0),
            borderSide: const BorderSide(color: AppColors.accentBlue, width: 1.5),
          ),
        ),
        useMaterial3: true,
      ),
      home: const _AuthGate(),
    );
  }
}

class _AuthGate extends StatefulWidget {
  const _AuthGate();

  @override
  State<_AuthGate> createState() => _AuthGateState();
}

class _AuthGateState extends State<_AuthGate> {
  final _auth = AuthService();

  @override
  void initState() {
    super.initState();
    _auth.addListener(_onAuthChanged);
  }

  @override
  void dispose() {
    _auth.removeListener(_onAuthChanged);
    super.dispose();
  }

  void _onAuthChanged() {
    if (mounted) setState(() {});
  }

  @override
  Widget build(BuildContext context) {
    return _auth.isLoggedIn ? const HomeView() : const LoginView();
  }
}
