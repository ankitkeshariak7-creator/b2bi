import React, { useEffect, useState } from 'react';
import TreeView from './TreeView';
import TreeNode from './TreeNode';
import { Search, Button, Tag, Tooltip, OverflowMenu, OverflowMenuItem } from '@carbon/react';
import { Information } from '@carbon/icons-react';
import { useTranslation } from 'react-i18next';
import './SFGTreeView.scss';
import { SFGEmptyState as EmptyState } from '../EmptyState/EmptyState';

const SFGTreeView = ({ name, className, data, selected, config, loadingState, emptyState, hoverableMenuItem = false, ...rest }) => {
  const { t } = useTranslation();
  const [searchText, setSearchText] = useState();
  const [filteredTreeData, setFilteredTreeData] = useState([]);
  const [expandedIds, setExpandedIds] = useState([]);

  const handleToggle = (nodeId) => {
    setExpandedIds((prev) => (prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]));
  };

  // TODO:: Need to refactor for color coding
  const getAdditionalInfo = (nodeId, { tag, tooltip, menu, badges, allExpired }) => {
    if (badges && Array.isArray(badges)) {
      return (
        <>
          {badges.map((badge, idx) => (
            <Tag key={badge.label + idx} type={allExpired ? 'outline' : badge.color ?? 'grey'} size="sm">
              {badge.label}
            </Tag>
          ))}
        </>
      );
    }
    if (tag) {
      return (
        <Tag type="high-contrast" size="sm">
          {tag}
        </Tag>
      );
    }
    if (tooltip) {
      return (
        <Tooltip label={tooltip} align="left">
          <button className="sfg--tooltip-trigger" type="button">
            <Information />
          </button>
        </Tooltip>
      );
    }
    if (menu) {
      return (
        <OverflowMenu data-testid={`overflow-menu-${nodeId}`} label={tooltip} align="left" size="sm">
          {menu.options.map((option) => (
            <OverflowMenuItem
              key={option.id}
              data-testid={option.id}
              onClick={() => {
                option.onAction({ id: nodeId });
              }}
              itemText={t(option.label)}
            />
          ))}
        </OverflowMenu>
      );
    }
    return null;
  };

  const renderTree = ({ nodes }) => {
    if (!nodes) return null;
    return nodes.map(({ children, additionalInfo, tooltip, menu, badges, ...nodeProps }) => {
      const allExpired = badges && Array.isArray(badges) && badges.length > 0 && badges.every((b) => b.expired);
      return (
        <TreeNode
          data-testid={nodeProps.id}
          key={nodeProps.id}
          isExpanded={expandedIds.includes(nodeProps.id)}
          renderIcon={nodeProps.icon ? nodeProps.icon : null}
          additionalInfo={getAdditionalInfo(nodeProps.id, {
            tag: additionalInfo,
            tooltip,
            menu,
            badges,
            allExpired
          })}
          metaInfo={nodes.metaInfo}
          name={nodeProps.label}
          onToggle={() => !allExpired && handleToggle(nodeProps.id)}
          className={allExpired && 'sfg--treenode--all-expired'}
          disabled={allExpired}
          hoverableMenuItem={hoverableMenuItem}
          {...nodeProps}
        >
          {renderTree({ nodes: children })}
        </TreeNode>
      );
    });
  };

  const onSearch = (searchInput) => {
    setSearchText(searchInput);
  };
  // TODO:: Need to refactor for api search and pagination
  const filterTreeData = (tree, searchText) => {
    let result = [];
    if (searchText === undefined || searchText === '') {
      result = tree;
    } else {
      for (const node of tree) {
        if (node.label.toLowerCase().includes(searchText.toLowerCase())) {
          result.push(node);
        } else if (node.children) {
          const subtree = filterTreeData(node.children, searchText);
          if (subtree.length) {
            result.push({
              id: node.id,
              value: node.value,
              label: node.label,
              children: subtree
            });
          }
        }
      }
    }
    return result;
  };

  useEffect(() => {
    setFilteredTreeData(filterTreeData(data, searchText));
  }, [searchText, data]);

  return (
    <>
      <div className="sfg--tree-view" data-testid="sfg--tree-view" name={name}>
        {config.search && (
          <Search
            closeButtonLabelText={t(config.search.closeLabel)}
            defaultValue=""
            id={name + '-search'}
            data-testid={name + '-search'}
            labelText={t(config.search.label)}
            placeholder={t(config.search.placeholder)}
            role="searchbox"
            size="md"
            type="text"
            className="sfg-tree-search"
            onKeyDown={(event) => {
              if (event.key === 'Enter' && config.search.onSearch) {
                config.search.onSearch(event.target.value);
              }
            }}
            onChange={(event) => {
              config.search.onSearch ? config.search.onSearch(event.target.value) : onSearch(event.target.value);
            }}
            onClear={() => {
              config.search.onSearch ? config.search.onSearch('') : onSearch('');
            }}
          />
        )}

        <TreeView
          hideLabel={config.treeView.hideLabel || false}
          label={t(config.treeView.label)}
          multiselect={config.treeView.multiSelect}
          showCheckbox={config.treeView.showCheckbox}
          selected={selected}
          onSelect={config.treeView.onSelect}
          size={config.treeView.size}
          isParentSelectable={config.treeView.isParentSelectable}
        >
          {emptyState === undefined || config.emptyStates === undefined ? (
            renderTree({ nodes: filteredTreeData })
          ) : (
            <>
              <EmptyState className="sfg-tree-view-emptystate" {...config.emptyStates[emptyState]}></EmptyState>
            </>
          )}
        </TreeView>
        {config.actions && (
          <div className="sfg--tree-view-actions">
            {config.actions.map((action) => (
              <Button
                key={action.name}
                id={action.id}
                name={action.name}
                kind="tertiary"
                size="sm"
                {...action.state()}
                className="full-width sfg--tree-view-action"
                onClick={action.onAction}
              >
                {t(action.label)}
              </Button>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export { SFGTreeView };
