import { ColourChart } from './colour-chart';

export function Preferences() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold lg:text-3xl">Preferences</h2>
        <p className="text-base text-zinc-200 sm:text-sm">Update your app preferences.</p>
      </div>
      <fieldset className="">
        <legend className="block font-semibold text-white">Theme</legend>
        <p className="text-sm/6 text-zinc-200">Select the colour theme for the app.</p>
        <ColourChart />
      </fieldset>
    </div>
  );
}
