Feature: Mobile-First Experience
  As a mobile user
  I want the interface optimized for my phone's browser
  So that I have a comfortable, readable experience

  Scenario: [US-007] - Layout fits mobile viewport without horizontal scroll
    Given a viewport width typical of a smartphone (360-430px)
    When the application renders
    Then all elements (clocks, location form) are fully visible without horizontal scrolling

  Scenario: [US-007] - Touch targets are appropriately sized
    Given the application is open on a touch device
    When I tap a button or form field
    Then the target is large enough to be reliably tapped without mis-taps

  Scenario: [US-007] - Fast load on mobile connection
    Given a typical mobile network connection
    When I load the application
    Then the page becomes interactive quickly, without loading unnecessary heavy assets
