# Feature sharing

Annotate an event class with `@PublicEvent()` and Freezed factory parameters
with `@PublicState()`. Import annotations from `package:core_bloc/core_bloc.dart`
or `package:core_bloc/annotations/share.dart`.

Run `dart run build_runner build` in the application. Outputs:

- `lib/shared/share.g.dart`: public API, no feature imports.
- `lib/shared/share_bindings.g.dart`: composition adapters importing owners.

Initialize the generated registry once in `main()`, before creating Blocs:

```dart
initializePublicApi();
```

`BaseBloc` connects automatically in a microtask after construction. Providers
need no binding calls. Closing the Bloc disconnects before its stream closes.
Reading or dispatching synchronously immediately after construction is too early;
wait for the connection microtask before using the API. A Bloc closed before that
microtask is never connected. Initialize the registry before any Bloc is created.

Consumers import only `share.g.dart`:

```dart
publicApi.setPageIndexLamsuLayoutEvent(1);
final current = publicApi.pageIndex;
final subscription = publicApi.pageIndexStream.listen(onPageChanged);
```

Cancel consumer subscriptions when their owner closes. Streams broadcast changes;
read the getter for the current value. Commands enqueue Bloc events and do not
wait for processing. For reactive widgets use `PublicBuilder` with
`publicApi.pageIndexListenable`. Values notify only when equality changes.

Names default to the event class with a lowercase first letter, or the state
parameter name. Both annotations accept an optional `name` alias. Duplicate names
fail generation. Only one active owner per Bloc API is supported; disconnected
reads and commands throw `StateError`.

Version one supports SDK and public custom class types (including nullable and
nested generic types), public unnamed event constructors, direct
`BaseBloc` subclasses, and presentation `*_bloc.dart` libraries under
`lib/feature`. Part event files and Freezed factory annotations are supported.
Generic commands, function/record types, multiple owner scopes and event completion futures
are not supported yet. Use immutable values; mutating a collection in place does
not emit state. Binding and publishing methods are adapter infrastructure and
must not be invoked by consuming features.
