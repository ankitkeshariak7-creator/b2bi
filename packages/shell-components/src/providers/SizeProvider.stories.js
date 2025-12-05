import { SizeProvider, useSize } from './size';

export default {
  title: '@b2bi-components/Providers/SizeProvider', // Group and name for the component in Storybook
  component: SizeProvider,
  argTypes: {}
};

const SizedComponent = ({ cSize, supportedSizes = ['sm', 'md', 'lg'] }) => {
  const size = useSize().resolveSize(cSize, supportedSizes);

  return (
    <>
      <div>Global size : {useSize().size}</div>
      <div>Component supported sizes : {JSON.stringify(['xs', 'sm', 'md', 'lg', 'xl', '2xl'])}</div>
      <div>Component size : {cSize || 'undefined'}</div>
      <div>Component supported sizes : {JSON.stringify(supportedSizes)}</div>
      <div>Resolved size: {size}</div>
    </>
  );
};

const Template = (args) => (
  <SizeProvider {...args}>
    <SizedComponent />
  </SizeProvider>
);

export const Basic = Template.bind({});
Basic.args = {
  size: 'md'
};

export const UnsupportMaxSize = Template.bind({});
UnsupportMaxSize.args = {
  size: 'xl'
};

export const UnsupportMinSize = Template.bind({});
UnsupportMinSize.args = {
  size: 'xs'
};

export const OverriddenSize = (args) => (
  <SizeProvider {...args}>
    <SizedComponent cSize={'sm'} />
  </SizeProvider>
);
OverriddenSize.args = {
  size: 'md'
};
