Feature: Location Input
  As a user
  I want to provide my geographic coordinates automatically or manually
  So that the app can compute my Zero Hour Time

  Scenario: [US-003] - Automatic geolocation granted
    Given I open the application in a mobile browser
    And I grant permission to the geolocation prompt
    When my coordinates are retrieved
    Then the application uses those coordinates to display my Zero Hour Time
    And no manual input form is shown

  Scenario: [US-003] - Loading state while waiting for geolocation
    Given I open the application
    And the browser has not yet responded to the geolocation request
    When the page renders
    Then the application shows a loading indicator instead of an empty or broken screen

  Scenario: [US-004] - Geolocation denied falls back to manual entry
    Given I open the application
    And I deny the geolocation permission prompt
    When the application detects it has no coordinates
    Then it displays a form to manually enter latitude and longitude

  Scenario: [US-004] - Valid manual coordinates are accepted
    Given the manual coordinate form is displayed
    When I enter latitude "52.2297" and longitude "21.0122" and submit
    Then the application computes and displays the Zero Hour Time for that location

  Scenario: [US-004] - Invalid manual coordinates are rejected
    Given the manual coordinate form is displayed
    When I enter latitude "120" and longitude "21.0122" and submit
    Then the application shows a clear validation error
    And no time conversion is performed

  Scenario: [US-004] - Switching to manual entry from auto-detected location
    Given my location was auto-detected via geolocation
    When I choose to check a different location
    Then I can access the manual coordinate entry form at any time
