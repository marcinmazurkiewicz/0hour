Feature: Zero Hour Time Conversion
  As a user
  I want to see the current system time and its Zero Hour Time equivalent, updating in real time
  So that I can read the time in the Zero Hour convention

  Background:
    Given the application has a valid location (latitude and longitude)
    And the sunrise time for that location and the current date is known

  Scenario: [US-001] - Zero hour matches sunrise
    Given the sunrise for today at the current location is at local time "06:12"
    When the system time is exactly "06:12"
    Then the Zero Hour Time clock shows "00:00:00"

  Scenario: [US-001] - Elapsed time since sunrise is shown correctly
    Given the sunrise for today at the current location is at local time "06:12"
    When the system time is "08:42"
    Then the Zero Hour Time clock shows "02:30:00"

  Scenario: [US-001] - Day length is proportionally scaled, not fixed 24h
    Given the sunrise today was at "06:00" and tomorrow's sunrise is at "06:20"
    When I compute the Zero Hour day length for today
    Then the Zero Hour day is scaled to the actual 24h20m interval between sunrises, not a fixed 24h

  Scenario: [US-002] - Clock updates at least once per second
    Given the application is open and displaying both clocks
    When 3 real seconds elapse
    Then the displayed system time and Zero Hour Time both advance by 3 seconds without a page reload

  Scenario: [US-002] - No drift over extended use
    Given the application has been open for 10 minutes
    When I compare the displayed system time to the actual system clock
    Then the difference is negligible (sub-second), showing no accumulated drift
