import 'dart:convert';
import 'dart:io';

class LocalStorage {
  static File get _file => File('${Directory.systemTemp.path}/urbanfix_civic_prefs.json');

  static Future<Map<String, dynamic>> _loadMap() async {
    try {
      final f = _file;
      if (await f.exists()) {
        final content = await f.readAsString();
        final decoded = jsonDecode(content);
        if (decoded is Map<String, dynamic>) return decoded;
      }
    } catch (_) {}
    return {};
  }

  static Future<void> _saveMap(Map<String, dynamic> map) async {
    try {
      await _file.writeAsString(jsonEncode(map));
    } catch (_) {}
  }

  static Future<String?> read(String key) async {
    final map = await _loadMap();
    final val = map[key];
    return val is String ? val : null;
  }

  static Future<void> write(String key, String value) async {
    final map = await _loadMap();
    map[key] = value;
    await _saveMap(map);
  }

  static Future<void> remove(String key) async {
    final map = await _loadMap();
    map.remove(key);
    await _saveMap(map);
  }
}
