# Test-Anleitung: Feierabend Calculator

## Problem 1: Plusminuten werden nicht gespeichert

### Test-Schritte:
1. Öffne die Anwendung
2. Setze Plusminuten auf einen Wert (z.B. 15)
3. Lade die Seite neu (F5)
4. ✅ **Erwartet**: Plusminuten sollten weiterhin 15 sein

### Debug:
- Öffne Browser-Konsole (F12)
- Suche nach "✅ Plusminuten geladen:" in der Konsole
- Sollte den korrekten Wert anzeigen

## Problem 2: Wochenplan funktioniert nicht

### Test-Schritte:
1. Öffne Einstellungen (⚙️ Button)
2. Setze Wochenplan-Zeiten (z.B. Montag: 07:30)
3. Aktiviere "Ankunftszeit aus Wochenplan verwenden"
4. Schließe Einstellungen
5. ✅ **Erwartet**: Ankunftszeit sollte auf 07:30 gesetzt werden
6. ✅ **Erwartet**: "📅 Aus Wochenplan" Indicator sollte erscheinen

### Debug:
- Öffne Browser-Konsole (F12)
- Suche nach folgenden Meldungen:
  - "📅 Weekly Schedule setting: true"
  - "Weekly Schedule geladen:"
  - "✅ Ankunftszeit aus Wochenplan gesetzt:"

## Lösungen implementiert:

### 1. Initialisierungs-Reihenfolge korrigiert
- `loadSettings()` wird jetzt **vor** `setDefaultValues()` aufgerufen
- Verhindert Überschreibung der gespeicherten Werte

### 2. Weekly Schedule Logik verbessert
- Bessere Debug-Ausgaben
- Korrekte Datenstruktur-Verwendung
- Visuelle Anzeige hinzugefügt

### 3. Event-Handler optimiert
- Sofortige Aktualisierung bei Wochenplan-Änderungen
- Automatisches Ein-/Ausblenden des Indicators

## Erwartete Console-Ausgaben:

```
FeierabendCalculator wird initialisiert...
=== LOAD SETTINGS START ===
Lade Einstellungen - Raw Data: {"workHours":"8","breakfastBreak":"15","lunchBreak":"30","autoCalculateEnd":true,"useWeeklySchedule":true,"autoPlusMinutes":"15"}
✅ Plusminuten auf Hauptfeld gesetzt: 15
📅 Weekly Schedule Checkbox: true
🕐 Ankunftszeit ist leer - setze Default-Werte
setArrivalTimeFromWeeklySchedule - Heute ist: Montag
Weekly Schedule geladen: {mondayStart: "07:30", ...}
✅ Ankunftszeit aus Wochenplan gesetzt: 07:30
```
