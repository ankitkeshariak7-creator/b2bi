module.exports = function ({ types: t }) {
  return {
    visitor: {
      JSXElement(path, state) {
        const filename = state.filename || '';
        if (!filename.endsWith('.page.js')) return;

        const opening = path.node.openingElement;
        let resourceKeyAttr = null;

        // Find and remove the resourceKey attribute
        opening.attributes = opening.attributes.filter((attr) => {
          if (t.isJSXAttribute(attr) && t.isJSXIdentifier(attr.name)) {
            if (attr.name.name === 'resourceKey') {
              resourceKeyAttr = attr;
              return false;
            }
          }
          return true;
        });

        if (resourceKeyAttr) {
          let keyValueNode;

          if (t.isStringLiteral(resourceKeyAttr.value)) {
            keyValueNode = resourceKeyAttr.value;
          } else if (t.isJSXExpressionContainer(resourceKeyAttr.value)) {
            keyValueNode = resourceKeyAttr.value.expression;
          } else {
            keyValueNode = t.stringLiteral('');
          }

          // Create: pageUtil.hasAccess(...) && <JSXElement />
          const logicalExpr = t.logicalExpression('&&', t.callExpression(t.memberExpression(t.identifier('pageUtil'), t.identifier('hasAccess')), [keyValueNode]), path.node);

          const parent = path.parentPath.node;
          const isJSXContext = t.isJSXElement(parent) || t.isJSXFragment(parent) || t.isJSXExpressionContainer(parent);

          if (isJSXContext) {
            path.replaceWith(t.jSXExpressionContainer(logicalExpr));
          } else {
            path.replaceWith(logicalExpr);
          }
        }
      }
    }
  };
};
