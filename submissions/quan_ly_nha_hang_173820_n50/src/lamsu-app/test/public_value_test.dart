import 'package:core_bloc/share/share.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  test('nullable projection supports reading before bind and after disconnect', () async {
    final value = PublicValue<String?>();
    expect(value.value, isNull);
    final events = <String?>[];
    final subscription = value.stream.listen(events.add);
    var notifications = 0;
    value.addListener(() => notifications++);
    value.publish('Hai');
    value.publish('Hai');
    expect(value.value, 'Hai');
    value.disconnect();
    expect(value.value, isNull);
    expect(events, ['Hai', null]);
    expect(notifications, 2);
    await subscription.cancel();
    value.dispose();
  });

  test('non-nullable projection still rejects missing owner', () {
    final value = PublicValue<int>();
    expect(() => value.value, throwsStateError);
    value.dispose();
  });
}
