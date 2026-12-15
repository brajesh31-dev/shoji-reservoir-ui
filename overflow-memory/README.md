# Overflow Memory

Adjust a simulated alarm with separate trigger and clear thresholds.

Value {level,trigger,reset,alarm}; optional initial attributes level, trigger, reset. Thresholds preserve a 5-point minimum gap. At/above trigger latches ON; at/below reset clears; in between, prior alarm state is retained. Alarm property is derived, not writable.

`shoji-change` bubbles across the shadow boundary on effective user input. Programmatic writes are silent. Install offline from a locally packed archive until publishing is verified.
