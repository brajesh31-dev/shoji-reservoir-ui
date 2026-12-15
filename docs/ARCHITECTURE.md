# Shoji Reservoir architecture

Three standalone browser controls share a theme, not a data store. The root umbrella only registers the independent modules. Nothing connects to a reservoir, controller or weather source.

~~~mermaid
flowchart LR
  P[Rail drag or native range] --> Draft[Validate minima and preview fixed total]
  Draft -->|cancel| Restore[Restore committed split]
  Draft -->|commit| Values[Store two values summing to 100 L]
  Values --> Art[Valve leads and paired levels settle]
  R[Rain, area and efficiency] --> Yield[Multiply and round to liters]
  T[Level and separated thresholds] --> Hold[Set, clear or hold previous alarm]
  Hold --> State[Readable latched status]
~~~

Changes from one tool do not drive another unless the hosting application explicitly connects them. The semantic value changes on commit, independently of whether decorative movement is enabled. The simulation is not a substitute for safety engineering or instrumentation.
