import 'package:intl/intl.dart';

/// "18:30:00" (what the API stores) → "6:30 PM". Null when no time was set.
String? formatBookingTime(String? value) {
  final parts = value?.split(':');
  if (parts == null || parts.length < 2) return null;
  final hour = int.tryParse(parts[0]);
  final minute = int.tryParse(parts[1]);
  if (hour == null || minute == null) return null;
  return DateFormat('h:mm a').format(DateTime(2000, 1, 1, hour, minute));
}
