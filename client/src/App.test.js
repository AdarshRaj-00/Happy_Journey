import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders HappyJourney title", () => {
  render(<App />);
  const element = screen.getByText(/HappyJourney/i);
  expect(element).toBeInTheDocument();
});