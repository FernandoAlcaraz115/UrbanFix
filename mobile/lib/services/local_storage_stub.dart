class LocalStorage {
  static final Map<String, String> _memory = {};

  static Future<String?> read(String key) async => _memory[key];

  static Future<void> write(String key, String value) async {
    _memory[key] = value;
  }

  static Future<void> remove(String key) async {
    _memory.remove(key);
  }
}
