import 'package:flutter/material.dart';
import '../core/constants/app_colors.dart';
import '../services/api_service.dart';
import '../services/auth_service.dart';
import '../services/report_service.dart';

class LoginView extends StatefulWidget {
  const LoginView({Key? key}) : super(key: key);

  @override
  State<LoginView> createState() => _LoginViewState();
}

class _LoginViewState extends State<LoginView> {
  final _formKey = GlobalKey<FormState>();
  final _authService = AuthService();

  bool _isRegister = false;
  bool _isLoading = false;
  bool _obscurePassword = true;
  String? _errorMessage;

  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _phoneController = TextEditingController();
  final _coloniaController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _phoneController.dispose();
    _coloniaController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate() || _isLoading) return;
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    String? error;
    if (_isRegister) {
      error = await _authService.register(
        fullName: _nameController.text.trim(),
        email: _emailController.text.trim(),
        phone: _phoneController.text.trim(),
        neighborhood: _coloniaController.text.trim(),
        password: _passwordController.text,
      );
    } else {
      error = await _authService.login(
        email: _emailController.text.trim(),
        password: _passwordController.text,
      );
    }

    if (!mounted) return;
    if (error == null) {
      await ReportService().syncWithServer();
    } else {
      setState(() {
        _errorMessage = error;
        _isLoading = false;
      });
    }
  }

  void _showServerIpDialog() {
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
            Icon(Icons.wifi_rounded, color: AppColors.petrol, size: 20.0),
            SizedBox(width: 8.0),
            Text('Servidor de UrbanFix', style: TextStyle(color: AppColors.textMain, fontSize: 16.0, fontWeight: FontWeight.w700)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Ingresa la IP y puerto que aparece en la ventana de iniciar.bat o en Configuración del panel web:',
              style: TextStyle(color: AppColors.textMuted, fontSize: 12.5, height: 1.4),
            ),
            const SizedBox(height: 12.0),
            TextField(
              controller: controller,
              style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
              decoration: const InputDecoration(hintText: 'Ej: 192.168.1.95:3001'),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Cancelar', style: TextStyle(color: AppColors.textMuted)),
          ),
          ElevatedButton(
            onPressed: () async {
              await ApiService().setServerHost(controller.text);
              final ok = await ApiService().checkHealth();
              if (!ctx.mounted) return;
              Navigator.pop(ctx);
              if (!mounted) return;
              setState(() {});
              ScaffoldMessenger.of(context).showSnackBar(
                SnackBar(
                  backgroundColor: ok ? AppColors.statusResolved : AppColors.statusCritical,
                  content: Text(
                    ok
                        ? 'Conectado correctamente a ${ApiService().currentHost}'
                        : 'No se pudo alcanzar ${ApiService().currentHost}',
                  ),
                ),
              );
            },
            child: const Text('Guardar y probar'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.bgCanvas,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.symmetric(horizontal: 22.0, vertical: 24.0),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.center,
                children: [
                  // Brand Identity
                  Container(
                    width: 52.0,
                    height: 52.0,
                    decoration: BoxDecoration(
                      color: AppColors.petrol,
                      borderRadius: BorderRadius.circular(14.0),
                    ),
                    child: const Icon(Icons.account_balance_rounded, color: Colors.white, size: 28.0),
                  ),
                  const SizedBox(height: 14.0),
                  const Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'UrbanFix',
                        style: TextStyle(
                          color: AppColors.textMain,
                          fontSize: 22.0,
                          fontWeight: FontWeight.w700,
                          letterSpacing: -0.4,
                        ),
                      ),
                      Text(
                        ' · Civic Technology',
                        style: TextStyle(
                          color: AppColors.cantera,
                          fontSize: 15.0,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4.0),
                  const Text(
                    'Ayuntamiento de Morelia, Michoacán',
                    style: TextStyle(color: AppColors.textMuted, fontSize: 13.0),
                  ),
                  const SizedBox(height: 24.0),

                  // Form Card
                  Container(
                    padding: const EdgeInsets.all(20.0),
                    decoration: BoxDecoration(
                      color: AppColors.bgSurface,
                      borderRadius: BorderRadius.circular(14.0),
                      border: Border.all(color: AppColors.borderSubtle),
                    ),
                    child: Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          // Segmented Toggle
                          Container(
                            padding: const EdgeInsets.all(3.0),
                            decoration: BoxDecoration(
                              color: AppColors.bgCanvas,
                              borderRadius: BorderRadius.circular(9.0),
                              border: Border.all(color: AppColors.borderSubtle),
                            ),
                            child: Row(
                              children: [
                                _modeButton('Iniciar sesión', !_isRegister, () {
                                  setState(() {
                                    _isRegister = false;
                                    _errorMessage = null;
                                  });
                                }),
                                _modeButton('Crear cuenta', _isRegister, () {
                                  setState(() {
                                    _isRegister = true;
                                    _errorMessage = null;
                                  });
                                }),
                              ],
                            ),
                          ),
                          const SizedBox(height: 18.0),

                          if (_errorMessage != null) ...[
                            Container(
                              width: double.infinity,
                              padding: const EdgeInsets.all(10.0),
                              margin: const EdgeInsets.only(bottom: 14.0),
                              decoration: BoxDecoration(
                                color: AppColors.statusCritical.withOpacity(0.10),
                                borderRadius: BorderRadius.circular(8.0),
                                border: Border.all(color: AppColors.statusCritical.withOpacity(0.3)),
                              ),
                              child: Text(
                                _errorMessage!,
                                style: const TextStyle(color: Color(0xFFB43232), fontSize: 12.5),
                              ),
                            ),
                          ],

                          if (_isRegister) ...[
                            TextFormField(
                              controller: _nameController,
                              textInputAction: TextInputAction.next,
                              style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
                              decoration: const InputDecoration(
                                labelText: 'Nombre completo',
                                prefixIcon: Icon(Icons.person_outline_rounded, size: 19.0),
                              ),
                              validator: (v) => v == null || v.trim().length < 3 ? 'Ingresa tu nombre completo' : null,
                            ),
                            const SizedBox(height: 12.0),
                          ],

                          TextFormField(
                            controller: _emailController,
                            keyboardType: TextInputType.emailAddress,
                            textInputAction: TextInputAction.next,
                            style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
                            decoration: const InputDecoration(
                              labelText: 'Correo electrónico',
                              prefixIcon: Icon(Icons.mail_outline_rounded, size: 19.0),
                            ),
                            validator: (v) => v == null || !v.contains('@') ? 'Ingresa un correo válido' : null,
                          ),
                          const SizedBox(height: 12.0),

                          if (_isRegister) ...[
                            TextFormField(
                              controller: _phoneController,
                              keyboardType: TextInputType.phone,
                              textInputAction: TextInputAction.next,
                              style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
                              decoration: const InputDecoration(
                                labelText: 'Teléfono (Morelia 443)',
                                prefixIcon: Icon(Icons.phone_outlined, size: 19.0),
                              ),
                              validator: (v) => v == null || v.trim().length < 7 ? 'Ingresa tu teléfono' : null,
                            ),
                            const SizedBox(height: 12.0),
                            TextFormField(
                              controller: _coloniaController,
                              textInputAction: TextInputAction.next,
                              style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
                              decoration: const InputDecoration(
                                labelText: 'Colonia (opcional)',
                                prefixIcon: Icon(Icons.location_on_outlined, size: 19.0),
                              ),
                            ),
                            const SizedBox(height: 12.0),
                          ],

                          TextFormField(
                            controller: _passwordController,
                            obscureText: _obscurePassword,
                            textInputAction: TextInputAction.done,
                            onFieldSubmitted: (_) => _submit(),
                            style: const TextStyle(color: AppColors.textMain, fontSize: 14.0),
                            decoration: InputDecoration(
                              labelText: 'Contraseña',
                              prefixIcon: const Icon(Icons.lock_outline_rounded, size: 19.0),
                              suffixIcon: IconButton(
                                icon: Icon(
                                  _obscurePassword ? Icons.visibility_outlined : Icons.visibility_off_outlined,
                                  size: 19.0,
                                ),
                                onPressed: () => setState(() => _obscurePassword = !_obscurePassword),
                              ),
                            ),
                            validator: (v) => v == null || v.length < 4 ? 'Mínimo 4 caracteres' : null,
                          ),
                          const SizedBox(height: 18.0),

                          SizedBox(
                            width: double.infinity,
                            height: 46.0,
                            child: ElevatedButton(
                              onPressed: _isLoading ? null : _submit,
                              child: _isLoading
                                  ? const SizedBox(
                                      width: 20.0,
                                      height: 20.0,
                                      child: CircularProgressIndicator(strokeWidth: 2.2, color: Colors.white),
                                    )
                                  : Text(_isRegister ? 'Crear cuenta ciudadana' : 'Entrar a UrbanFix'),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 16.0),
                  TextButton.icon(
                    onPressed: _showServerIpDialog,
                    icon: const Icon(Icons.wifi_rounded, size: 16.0, color: AppColors.textMuted),
                    label: Text(
                      'Servidor: ${ApiService().currentHost}',
                      style: const TextStyle(color: AppColors.textMuted, fontSize: 12.0),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _modeButton(String label, bool active, VoidCallback onTap) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 9.0),
          alignment: Alignment.center,
          decoration: BoxDecoration(
            color: active ? AppColors.bgSurface : Colors.transparent,
            borderRadius: BorderRadius.circular(7.0),
            border: active ? Border.all(color: AppColors.borderSubtle) : null,
          ),
          child: Text(
            label,
            style: TextStyle(
              color: active ? AppColors.petrol : AppColors.textMuted,
              fontSize: 13.0,
              fontWeight: active ? FontWeight.w700 : FontWeight.w500,
            ),
          ),
        ),
      ),
    );
  }
}
