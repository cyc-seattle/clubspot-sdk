import { describeFeature, loadFeature } from "@amiceli/vitest-cucumber";
import { expect } from "vitest";
import { Camp, CampClass, Club, RuleEngine, queryCampRegistrationRules } from "../../src/index.js";
import { fake, signInAsAdmin } from "./support.js";

const feature = await loadFeature("features/registration-rules.feature");

const day = (date: string) => new Date(`${date}T00:00:00Z`);

describeFeature(feature, ({ Scenario }) => {
  Scenario("A scheduled camp's rules, without the archived one", ({ Given, And, When, Then }) => {
    let club: Club;
    let camp: Camp;
    let campClass: CampClass;
    let found: RuleEngine[];

    Given(
      "the club {string} has a scheduled camp {string} with a class {string}",
      async (_, clubName: string, campName: string, className: string) => {
        club = await fake.club(clubName);
        camp = await fake.camp(club, campName, { registration_status: "scheduled" });
        campClass = await fake.campClass(camp, className);
      },
    );

    And("{string} opens on {string} and closes on {string}", async (_, __: string, opens: string, closes: string) => {
      await fake.registrationRule(camp, { startDate: day(opens), endDate: day(closes) });
    });

    And("{string} has its own window, from {string}", async (_, __: string, opens: string) => {
      await fake.registrationRule(camp, { startDate: day(opens), classes: [campClass] });
    });

    And("{string} has an archived rule", async () => {
      await fake.registrationRule(camp, { archived: true });
    });

    When("an admin reads the camp registration rules of {string}", async () => {
      await signInAsAdmin();
      found = await queryCampRegistrationRules(club).find();
    });

    Then(
      "the rules found are the default rule from {string} to {string}, and one for {string} from {string}",
      (_, opens: string, closes: string, className: string, classOpens: string) => {
        expect(
          found.map((rule) => ({
            default: rule.get("default") ?? false,
            startDate: rule.get("startDate"),
            endDate: rule.get("endDate"),
            classes: (rule.get("campClassObjects") ?? []).map((c) => c.get("name")),
          })),
        ).toEqual([
          { default: true, startDate: day(opens), endDate: day(closes), classes: [] },
          { default: false, startDate: day(classOpens), endDate: undefined, classes: [fake.named(className)] },
        ]);
      },
    );
  });
});
