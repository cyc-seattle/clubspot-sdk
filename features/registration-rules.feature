Feature: Reading a club's camp registration windows
  A scheduled camp takes registrations only within its rules' windows: its default rule for the
  whole camp, and a rule of their own for some of its classes. An archived rule no longer applies.

  Scenario: A scheduled camp's rules, without the archived one
    Given the club "Puget Youth Sailing" has a scheduled camp "Summer Optis" with a class "Green Fleet"
    And "Summer Optis" opens on "2027-02-23" and closes on "2027-09-01"
    And "Green Fleet" has its own window, from "2027-02-01"
    And "Summer Optis" has an archived rule
    When an admin reads the camp registration rules of "Puget Youth Sailing"
    Then the rules found are the default rule from "2027-02-23" to "2027-09-01", and one for "Green Fleet" from "2027-02-01"
