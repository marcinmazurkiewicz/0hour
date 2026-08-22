Feature: Sunrise Calculation Accuracy
  As a user
  I want the sunrise time (the Zero Hour boundary) to be calculated accurately for my location
  So that I can trust the displayed Zero Hour Time

  Scenario: [US-005] - Sunrise matches a known reference within tolerance
    Given the coordinates for Warsaw, Poland (52.2297, 21.0122) and a known date
    When the application calculates sunrise for that location and date
    Then the result matches the reference astronomical sunrise time within a few minutes of tolerance

  Scenario: [US-005] - Correct sunrise across different latitudes
    Given coordinates near the equator, mid-latitude, and near (but not within) the polar circle
    When the application calculates sunrise for each location on the same date
    Then each result is correct for its respective latitude

  Scenario: [US-005] - Correct sunrise across seasons
    Given a fixed location
    When the application calculates sunrise for a summer date and a winter date
    Then the calculated sunrise times correctly reflect the seasonal shift

  Scenario: [US-006] - Polar day/night handled gracefully
    Given coordinates within the polar circle on a date with no sunrise (polar night)
    When the application attempts to calculate the Zero Hour Time
    Then it displays a clear message explaining that sunrise does not occur for this location and date
    And it does not show a broken or default time value

  Scenario: [US-006] - Location change remains available after the no-sunrise message
    Given the no-sunrise message is displayed
    When I view the screen
    Then the manual location entry option is still accessible
