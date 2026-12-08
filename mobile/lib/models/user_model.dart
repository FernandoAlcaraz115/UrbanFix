class UserModel {
  final String id;
  final String fullName;
  final String email;
  final String phone;
  final String neighborhood;
  final DateTime createdAt;

  UserModel({
    required this.id,
    required this.fullName,
    required this.email,
    required this.phone,
    required this.neighborhood,
    required this.createdAt,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] ?? '',
      fullName: json['fullName'] ?? 'Ciudadano',
      email: json['email'] ?? '',
      phone: json['phone'] ?? '',
      neighborhood: json['neighborhood'] ?? 'Morelia, Michoacán',
      createdAt: DateTime.tryParse(json['createdAt'] ?? '') ?? DateTime.now(),
    );
  }

  Map<String, dynamic> toJson() => {
    'id': id,
    'fullName': fullName,
    'email': email,
    'phone': phone,
    'neighborhood': neighborhood,
    'createdAt': createdAt.toIso8601String(),
  };
}
