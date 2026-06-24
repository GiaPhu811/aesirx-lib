/*
 * @copyright   Copyright (C) 2022 AesirX. All rights reserved.
 * @license     GNU General Public License version 3, see LICENSE.
 */

import AesirXApiInstance from '../../Gateway/Instance';
import BaseRoute from '../../Abstract/BaseRoute';

class PimLanguageRoute extends BaseRoute {
  option = 'reditem-item_pim_language';

  getList = (filters: any = {}) => {
    return AesirXApiInstance.get(
      this.createRequestURL({
        option: this.option,
        ...filters,
      })
    );
  };
}

export default PimLanguageRoute;
